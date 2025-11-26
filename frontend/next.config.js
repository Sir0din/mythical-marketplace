/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
    NEXT_PUBLIC_CONTRACT_ADDRESS: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0xc5bE5e1215363c6692a702F1Cd6c3Be3dacBbE77',
    NEXT_PUBLIC_URUGUOIN_TOKEN: process.env.NEXT_PUBLIC_URUGUOIN_TOKEN || '0xc5bE5e1215363c6692a702F1Cd6c3Be3dacBbE77',
    NEXT_PUBLIC_CHAIN_ID: process.env.NEXT_PUBLIC_CHAIN_ID || '80001', // COTI Mainnet
  }
}

module.exports = nextConfig
