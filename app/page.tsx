
"use client"
import { useState } from 'react'
import type { NextPage } from 'next'
// import styles from '../styles/Home.module.css'
import Header from '../components/Header'
// import WalletConnection from '@/components/WalletConnection'

// Wagmi 实现
import AdressBalance from '@/components/AddressBalance' 
import ERC20Balance from '@/components/Erc20Balance'
import Erc20TransferEvents from '@/components/Erc20TransferEvent'
import Erc20Transfer from '@/components/Erc20Transfer'
import SendETH from '@/components/sendETH'

// viem 实现
import EthBalanceViem from '@/components/EthBalanceViem'
import Erc20BalanceViem from '@/components/Erc20BalanceViem'

// Ethers.js实现
import EthBalanceEthers from '@/components/EthBalanceEthers'
import Erc20BalanceEthers from '@/components/Erc20BalanceEthers'

type Implementation = 'wagmi' | 'viem' | 'ethers'

const Home: NextPage = () => {
// function Home() {
  const [activeTab, setActiveTab] = useState<Implementation>('wagmi')

  const tabs = [
    { id: 'wagmi', label: 'Wagmi', color: 'blue' },
    { id: 'viem', label: 'Viem', color: 'green' },
    { id: 'ethers', label: 'Ethers.js', color: 'purple' },
  ] as const


  return (
    <div>
      <Header />
      <main className="min-h-screen p-6 bg-linear-to-br from-blue-50 to-indigo-100">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
            Web3 DApp Demo - ERC20 合约操作
          </h1>
          {/* 🔗钱包 */}
          {/* <WalletConnection /> */}

            {/* 标签页导航 */}
        <div className="flex gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === tab.id
                  ? `bg-${tab.color}-600 text-white shadow-lg`
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

          {/* 使用wagmi交互库连接钱包，并实现的几个操作 */}
           {/* Wagmi 实现 */}
        {activeTab === 'wagmi' && (
          <div className="grid gap-6">
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-700 font-medium">💡 使用 Wagmi hooks 实现</p>
            </div>
             {/* 查询钱包余额 */}
            <AdressBalance /> 
            {/* 获取合约中banlanceOf函数取得账户余额 */}
            <ERC20Balance />
            {/* 监听 Transfer 事件 */}
            <Erc20TransferEvents/>
            {/* ERC20 转账 */}
            <Erc20Transfer />
            {/* 发送ETH */}
            <SendETH/>  
          </div>
        )}
          {/* Viem 实现 */}
        {activeTab === 'viem' && (
          <div className="grid gap-6">
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-700 font-medium">💡 使用 Viem 实现</p>
            </div>
            <EthBalanceViem />
            <Erc20BalanceViem />
          </div>
        )}
          {/* Ethers.js 实现 */}
        {activeTab === 'ethers' && (  
          <div className="grid gap-6">
             <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
              <p className="text-sm text-purple-700 font-medium">💡 使用 Ethers.js 直接调用实现</p>
            </div>
            <EthBalanceEthers/>
            <Erc20BalanceEthers/>
          </div>
        )}
          {/* <div className="mt-8 p-4 bg-white rounded-lg border border-gray-200">
            <h3 className="font-bold mb-2">使用说明</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
              <li>连接你的 MetaMask 钱包（确保选择 Sepolia 测试网）</li>
              <li>
                在 <code className="bg-gray-100 px-1 rounded">.env</code>{' '}
                文件中配置{' '}
                <code className="bg-gray-100 px-1 rounded">
                  SEPOLIA_RPC_URL
                </code>{' '}
                和 <code className="bg-gray-100 px-1 rounded">PRIVATE_KEY</code>
              </li>
              <li>
                运行{' '}
                <code className="bg-gray-100 px-1 rounded">
                  npx hardhat run scripts/deploy.ts --network sepolia
                </code>{' '}
                部署合约
              </li>
              <li>
                将合约地址填入{' '}
                <code className="bg-gray-100 px-1 rounded">.env</code> 的{' '}
                <code className="bg-gray-100 px-1 rounded">
                  NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS
                </code>
              </li>
              <li>测试各项功能！</li>
            </ol>
          </div> */}
        </div>
      </main>
      {/* <footer className={styles.footer}>
        <a href="https://rainbow.me" rel="noopener noreferrer" target="_blank">
          Made with ❤️ by your frens at 🌈
        </a>
      </footer> */}
    </div>
  )
}

export default Home
