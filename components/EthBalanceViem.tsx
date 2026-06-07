/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'

import { useState } from 'react'
import {
  createPublicClient,
  http,
  formatEther,
  createWalletClient,
  parseEther,
  custom,
} from 'viem'
import { sepolia } from 'viem/chains'
// import { privateKeyToAccount } from 'viem/accounts'

const RPC_URL = 'https://sepolia.infura.io/v3/87bbb779d43f4535b3603bbd37ba8046'
// const RPC_URL = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || 'https://rpc.sepolia.org'
// const PRIVATE_KEY = process.env.PRIVATE_KEY as `0x${string}`
const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(RPC_URL),
})

export default function EthBalanceViem() {
  const [address, setAddress] = useState('')
  const [balance, setBalance] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  //
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [hash, setHash] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [transferError, setTransferError] = useState<string | null>(null)

  const handleQuery = async () => {
    if (!address) return
    setIsLoading(true)
    setError(null)
    try {
      const balanceWei = await publicClient.getBalance({
        address: address as `0x${string}`,
      })
      setBalance(formatEther(balanceWei))
    } catch (err) {
      setError(err instanceof Error ? err.message : '查询失败')
    } finally {
      setIsLoading(false)
    }
  }

  const handleTransfer = async () => {
    if (!to || !amount) return
    setIsPending(true)
    setTransferError(null)
    setHash(null)
    setIsConfirmed(false)

    try {
      if (!window.ethereum) {
        throw new Error('请安装 MetaMask 钱包')
      }

      const [accountAddress] = (await window.ethereum.request({
        method: 'eth_requestAccounts',
      })) as string[]

      const walletClient = createWalletClient({
        chain: sepolia,
        transport: custom(window.ethereum!),
      })

      const txHash = await walletClient.sendTransaction({
        account: accountAddress as `0x${string}`,
        to: to as `0x${string}`,
        value: parseEther(amount),
      })

      setHash(txHash)
      setIsPending(false)
      setIsConfirming(true)

      const receipt = await publicClient.waitForTransactionReceipt({
        hash: txHash,
      })

      setIsConfirming(false)
      setIsConfirmed(true)
    } catch (err) {
      setTransferError(err instanceof Error ? err.message : '转账失败')
      setIsPending(false)
      setIsConfirming(false)
    }
  }

  return (
    <div>
      <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
        <h2 className="text-xl font-bold mb-4">1. 查询 ETH 余额 (Viem)</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              地址
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="0x..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={handleQuery}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
            disabled={isLoading}
          >
            {isLoading ? '查询中...' : '查询余额'}
          </button>
          {balance !== null && (
            <div className="p-4 bg-green-50 rounded">
              <p className="text-lg font-semibold">
                {Number(balance).toFixed(4)} ETH
              </p>
            </div>
          )}
          {error && (
            <div className="p-4 bg-red-50 rounded text-red-600">
              错误: {error}
            </div>
          )}
        </div>
      </div>
      <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
        <h2 className="text-xl font-bold mb-4">2. 发送 ETH (Viem)</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              接收地址
            </label>
            <input
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="0x..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              金额 (ETH)
            </label>
            <input
              type="number"
              step="0.001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={handleTransfer}
            disabled={isPending || isConfirming}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition disabled:opacity-50"
          >
            {isPending
              ? '确认交易中...'
              : isConfirming
                ? '等待确认...'
                : '发送'}
          </button>
          {hash && (
            <div className="p-4 bg-blue-50 rounded">
              <p className="text-sm">
                交易哈希:{' '}
                <span className="font-mono text-xs break-all">{hash}</span>
              </p>
            </div>
          )}
          {isConfirmed && (
            <div className="p-4 bg-green-100 rounded text-green-700">
              交易成功！
            </div>
          )}
          {transferError && (
            <div className="p-4 bg-red-50 rounded text-red-600">
              错误: {transferError}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
