// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title MythicalMarketplace
 * @dev Decentralized marketplace for Uruguoin (0uro) transactions with escrow
 */
contract MythicalMarketplace is ReentrancyGuard, Ownable, Pausable {
    
    IERC20 public uruguoinToken;
    uint256 public platformFeePercent = 50; // 0.5% (in basis points: 50/10000)
    uint256 public constant BURN_PERCENT = 5; // 0.05% of fee burned
    uint256 public constant COMMUNITY_PERCENT = 150; // 0.15% to community
    
    address public treasuryAddress;
    
    // Listing types
    enum ListingType { FIXED_PRICE, AUCTION, SUBSCRIPTION, BUNDLE, PAY_WHAT_YOU_WANT, PRE_ORDER }
    enum ListingStatus { ACTIVE, SOLD, CANCELLED, COMPLETED }
    
    // Structures
    struct Listing {
        uint256 listingId;
        address seller;
        string title;
        string description;
        string category;
        ListingType listingType;
        uint256 priceInUruguoin;
        ListingStatus status;
        uint256 createdAt;
        uint256 expiresAt;
        uint256 salesCount;
        uint256 rating; // 0-5 stars * 100 (e.g., 480 = 4.8 stars)
        bool acceptsAlternativeTokens;
        string ipfsHash; // IPFS hash for images/metadata
    }
    
    struct Order {
        uint256 orderId;
        uint256 listingId;
        address buyer;
        address seller;
        uint256 amount;
        uint256 createdAt;
        uint256 deliveryDeadline;
        OrderStatus status;
        bool deliveryConfirmed;
    }
    
    enum OrderStatus { PENDING, ESCROWED, SHIPPED, DELIVERED, COMPLETED, DISPUTED, REFUNDED }
    
    struct SellerStats {
        uint256 totalSales;
        uint256 totalEarned;
        uint256 reputation; // weighted rating
        uint256 activeListings;
        uint256 completedOrders;
    }
    
    struct BuyerStats {
        uint256 totalSpent;
        uint256 purchaseCount;
        uint256 cashbackEarned;
    }
    
    // Storage
    mapping(uint256 => Listing) public listings;
    mapping(uint256 => Order) public orders;
    mapping(address => SellerStats) public sellerStats;
    mapping(address => BuyerStats) public buyerStats;
    mapping(address => uint256) public escrowBalance;
    mapping(address => uint256) public pendingWithdrawals;
    
    uint256 public listingCounter = 1;
    uint256 public orderCounter = 1;
    uint256 public totalVolumeUruguoin = 0;
    
    // Events
    event ListingCreated(uint256 indexed listingId, address indexed seller, string title, uint256 price);
    event OrderCreated(uint256 indexed orderId, uint256 indexed listingId, address indexed buyer, uint256 amount);
    event OrderEscrowed(uint256 indexed orderId, uint256 amount);
    event DeliveryConfirmed(uint256 indexed orderId);
    event OrderCompleted(uint256 indexed orderId, address indexed seller, uint256 sellerAmount, uint256 platformFee);
    event CashbackDistributed(address indexed buyer, uint256 amount);
    event RefundIssued(uint256 indexed orderId, address indexed buyer, uint256 amount);
    event DisputeRaised(uint256 indexed orderId);
    event ListingCancelled(uint256 indexed listingId);
    
    constructor(address _uruguoinToken, address _treasury) {
        uruguoinToken = IERC20(_uruguoinToken);
        treasuryAddress = _treasury;
    }
    
    // ======================
    // LISTING FUNCTIONS
    // ======================
    
    function createListing(
        string memory _title,
        string memory _description,
        string memory _category,
        ListingType _listingType,
        uint256 _priceInUruguoin,
        uint256 _expiresAt,
        string memory _ipfsHash
    ) external nonReentrant {
        require(_priceInUruguoin > 0, "Price must be > 0");
        require(_expiresAt > block.timestamp, "Expiry must be in future");
        
        uint256 listingId = listingCounter++;
        
        listings[listingId] = Listing({
            listingId: listingId,
            seller: msg.sender,
            title: _title,
            description: _description,
            category: _category,
            listingType: _listingType,
            priceInUruguoin: _priceInUruguoin,
            status: ListingStatus.ACTIVE,
            createdAt: block.timestamp,
            expiresAt: _expiresAt,
            salesCount: 0,
            rating: 0,
            acceptsAlternativeTokens: false,
            ipfsHash: _ipfsHash
        });
        
        sellerStats[msg.sender].activeListings++;
        
        emit ListingCreated(listingId, msg.sender, _title, _priceInUruguoin);
    }
    
    function cancelListing(uint256 _listingId) external {
        Listing storage listing = listings[_listingId];
        require(msg.sender == listing.seller, "Only seller can cancel");
        require(listing.status == ListingStatus.ACTIVE, "Listing not active");
        
        listing.status = ListingStatus.CANCELLED;
        sellerStats[msg.sender].activeListings--;
        
        emit ListingCancelled(_listingId);
    }
    
    // ======================
    // ORDER & PURCHASE FUNCTIONS
    // ======================
    
    function purchaseWithUruguoin(uint256 _listingId) external nonReentrant whenNotPaused {
        Listing storage listing = listings[_listingId];
        require(listing.status == ListingStatus.ACTIVE, "Listing not active");
        require(listing.expiresAt > block.timestamp, "Listing expired");
        
        uint256 amount = listing.priceInUruguoin;
        
        // Transfer tokens from buyer to contract (escrow)
        require(
            uruguoinToken.transferFrom(msg.sender, address(this), amount),
            "Transfer failed"
        );
        
        uint256 orderId = orderCounter++;
        
        orders[orderId] = Order({
            orderId: orderId,
            listingId: _listingId,
            buyer: msg.sender,
            seller: listing.seller,
            amount: amount,
            createdAt: block.timestamp,
            deliveryDeadline: block.timestamp + 14 days,
            status: OrderStatus.ESCROWED,
            deliveryConfirmed: false
        });
        
        escrowBalance[address(this)] += amount;
        totalVolumeUruguoin += amount;
        
        // Track buyer stats
        buyerStats[msg.sender].totalSpent += amount;
        buyerStats[msg.sender].purchaseCount++;
        
        // 2% cashback for buyers paying in 0uro
        uint256 cashbackAmount = (amount * 2) / 100;
        pendingWithdrawals[msg.sender] += cashbackAmount;
        buyerStats[msg.sender].cashbackEarned += cashbackAmount;
        
        emit OrderCreated(orderId, _listingId, msg.sender, amount);
        emit OrderEscrowed(orderId, amount);
        emit CashbackDistributed(msg.sender, cashbackAmount);
    }
    
    function confirmDelivery(uint256 _orderId) external {
        Order storage order = orders[_orderId];
        require(msg.sender == order.buyer, "Only buyer can confirm");
        require(order.status == OrderStatus.ESCROWED, "Order not escrowed");
        
        order.deliveryConfirmed = true;
        order.status = OrderStatus.DELIVERED;
        
        emit DeliveryConfirmed(_orderId);
    }
    
    function completeOrder(uint256 _orderId) external nonReentrant {
        Order storage order = orders[_orderId];
        Listing storage listing = listings[order.listingId];
        
        require(msg.sender == order.buyer || msg.sender == order.seller, "Not authorized");
        require(order.status == OrderStatus.DELIVERED, "Order not delivered");
        require(order.deliveryConfirmed, "Delivery not confirmed");
        
        order.status = OrderStatus.COMPLETED;
        listing.status = ListingStatus.SOLD;
        listing.salesCount++;
        
        // Calculate fees
        uint256 platformFee = (order.amount * platformFeePercent) / 10000;
        uint256 sellerAmount = order.amount - platformFee;
        
        // Distribution
        uint256 burnAmount = (platformFee * BURN_PERCENT) / 1000;
        uint256 communityAmount = (platformFee * COMMUNITY_PERCENT) / 1000;
        uint256 treasuryAmount = platformFee - burnAmount - communityAmount;
        
        // Transfer to seller
        pendingWithdrawals[order.seller] += sellerAmount;
        
        // Transfer to treasury
        pendingWithdrawals[treasuryAddress] += treasuryAmount + communityAmount;
        
        // Burn (send to 0x0 or hold in contract)
        // For now, held in contract as burn
        
        sellerStats[order.seller].totalSales++;
        sellerStats[order.seller].totalEarned += sellerAmount;
        sellerStats[order.seller].completedOrders++;
        
        emit OrderCompleted(_orderId, order.seller, sellerAmount, platformFee);
    }
    
    function raiseDispute(uint256 _orderId) external {
        Order storage order = orders[_orderId];
        require(msg.sender == order.buyer || msg.sender == order.seller, "Not authorized");
        require(order.status == OrderStatus.ESCROWED || order.status == OrderStatus.DELIVERED, "Cannot dispute");
        
        order.status = OrderStatus.DISPUTED;
        
        emit DisputeRaised(_orderId);
    }
    
    function refundOrder(uint256 _orderId) external onlyOwner nonReentrant {
        Order storage order = orders[_orderId];
        require(order.status == OrderStatus.DISPUTED, "Order not disputed");
        
        order.status = OrderStatus.REFUNDED;
        pendingWithdrawals[order.buyer] += order.amount;
        
        emit RefundIssued(_orderId, order.buyer, order.amount);
    }
    
    // ======================
    // WITHDRAWAL & TREASURY
    // ======================
    
    function withdraw(uint256 _amount) external nonReentrant {
        require(pendingWithdrawals[msg.sender] >= _amount, "Insufficient balance");
        
        pendingWithdrawals[msg.sender] -= _amount;
        require(uruguoinToken.transfer(msg.sender, _amount), "Transfer failed");
    }
    
    function getPendingBalance(address _user) external view returns (uint256) {
        return pendingWithdrawals[_user];
    }
    
    // ======================
    // ADMIN FUNCTIONS
    // ======================
    
    function setTreasuryAddress(address _treasury) external onlyOwner {
        treasuryAddress = _treasury;
    }
    
    function setPlatformFee(uint256 _feePercent) external onlyOwner {
        require(_feePercent <= 1000, "Fee too high"); // Max 10%
        platformFeePercent = _feePercent;
    }
    
    function pause() external onlyOwner {
        _pause();
    }
    
    function unpause() external onlyOwner {
        _unpause();
    }
    
    // ======================
    // GETTER FUNCTIONS
    // ======================
    
    function getListing(uint256 _listingId) external view returns (Listing memory) {
        return listings[_listingId];
    }
    
    function getOrder(uint256 _orderId) external view returns (Order memory) {
        return orders[_orderId];
    }
    
    function getSellerStats(address _seller) external view returns (SellerStats memory) {
        return sellerStats[_seller];
    }
    
    function getBuyerStats(address _buyer) external view returns (BuyerStats memory) {
        return buyerStats[_buyer];
    }
}
