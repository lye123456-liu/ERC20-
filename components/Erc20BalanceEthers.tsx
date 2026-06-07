/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState, useEffect } from 'react'
import { JsonRpcProvider, Contract, BrowserProvider, parseUnits, formatUnits } from 'ethers'
import { erc20Abi } from 'viem'

// const RPC_URL = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || 'https://rpc.sepolia.org'
const RPC_URL = 'https://sepolia.infura.io/v3/87bbb779d43f4535b3603bbd37ba8046'
// const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS
const CONTRACT_ADDRESS = '0xFBf75f65B26014aa41c6B583cC262514F7F69f2e'

interface TransferEvent {
  from: string
  to: string
  value: bigint
  transactionHash: string
}

export default function Erc20BalanceEthers() {
  const [address, setAddress] = useState('')
  const [balance, setBalance] = useState<string | null>(null)
  const [symbol, setSymbol] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [hash, setHash] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [transferError, setTransferError] = useState<string | null>(null)

  const [events, setEvents] = useState<TransferEvent[]>([])

  const handleQuery = async () => {
    if (!address || !CONTRACT_ADDRESS) return
    setIsLoading(true)
    setError(null)
    try {
      const provider = new JsonRpcProvider(RPC_URL)
      const contract = new Contract(CONTRACT_ADDRESS, erc20Abi, provider)

      const [balanceResult, decimalsResult, symbolResult] = await Promise.all([
        contract.balanceOf(address),
        contract.decimals(),
        contract.symbol(),
      ])
      console.log(balanceResult)
      // const formattedBalance = Number(balanceResult) / Math.pow(10, decimalsResult)
      const formattedBalance = formatUnits(balanceResult, decimalsResult)
      setBalance(formattedBalance.toString())
      setSymbol(symbolResult)
    } catch (err) {
      setError(err instanceof Error ? err.message : '查询失败')
    } finally {
      setIsLoading(false)
    }
  }

  const handleTransfer = async () => {
    if (!to || !amount || !CONTRACT_ADDRESS) return
    setIsPending(true)
    setTransferError(null)
    setHash(null)
    setIsConfirmed(false)

    try {
      if (!window.ethereum) {
        throw new Error('请安装 MetaMask 钱包')
      }

      const provider = new BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const contract = new Contract(CONTRACT_ADDRESS, erc20Abi, signer)

      const decimals = await contract.decimals()
      const tx = await contract.transfer(to, parseUnits(amount, decimals))

      setHash(tx.hash)
      setIsPending(false)
      setIsConfirming(true)

      await tx.wait()

      setIsConfirming(false)
      setIsConfirmed(true)
    } catch (err) {
      setTransferError(err instanceof Error ? err.message : '转账失败')
      setIsPending(false)
      setIsConfirming(false)
    }
  }

   useEffect(() => {
    if (!CONTRACT_ADDRESS) return

    const provider = new JsonRpcProvider(RPC_URL)
    const contract = new Contract(CONTRACT_ADDRESS, erc20Abi, provider)

    const handleTransfer = (from: string, to: string, value: bigint, event: any) => {
      setEvents((prev) => [
        {
          from,
          to,
          value,
          transactionHash: event.log.transactionHash,
        },
        ...prev,
      ])
    }

    contract.on('Transfer', handleTransfer)

    return () => {
      contract.off('Transfer', handleTransfer)
    }
  }, [])


  return (
    <div>
      <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
        <h2 className="text-xl font-bold mb-4">
          3. 查询 ERC20 余额 (Ethers.js)
        </h2>
        {!CONTRACT_ADDRESS ? (
          <p className="text-red-500">
            请先设置 NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS 环境变量
          </p>
        ) : (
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
                  {Number(balance)} {symbol}
                  {/* {Number(balance).toFixed(4)} {symbol} */}
                </p>
              </div>
            )}
            {error && (
              <div className="p-4 bg-red-50 rounded text-red-600">
                错误: {error}
              </div>
            )}
          </div>
        )}
      </div>
      <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
        <h2 className="text-xl font-bold mb-4">
          4. ERC20 Token 转账 (Ethers.js)
        </h2>
        {!CONTRACT_ADDRESS ? (
          <p className="text-red-500">
            请先设置 NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS 环境变量
          </p>
        ) : (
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
                金额
              </label>
              <input
                type="number"
                step="0.001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={handleTransfer}
              disabled={isPending || isConfirming}
              className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 transition disabled:opacity-50"
            >
              {isPending
                ? '确认交易中...'
                : isConfirming
                  ? '等待确认...'
                  : '转账'}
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
                转账成功！
              </div>
            )}
            {transferError && (
              <div className="p-4 bg-red-50 rounded text-red-600">
                错误: {transferError}
              </div>
            )}
          </div>
        )}
      </div>
       <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
      <h2 className="text-xl font-bold mb-4">5. 监听 ERC20 Transfer 事件 (Ethers.js)</h2>
      {!CONTRACT_ADDRESS ? (
        <p className="text-red-500">请先设置 NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS 环境变量</p>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">实时监听该合约的 Transfer 事件...</p>
          {events.length > 0 ? (
            <div className="space-y-3">
              {events.map((event, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="text-xs space-y-1">
                    <p>
                      <span className="font-medium">From:</span> {event.from}
                    </p>
                    <p>
                      <span className="font-medium">To:</span> {event.to}
                    </p>
                    <p>
                      <span className="font-medium">Value:</span> {event.value.toString()}
                    </p>
                    <p className="text-gray-400">
                      Tx: {event.transactionHash}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 italic">暂无事件，进行一笔转账来测试！</p>
          )}
        </div>
      )}
    </div>
    </div>
  )
}
