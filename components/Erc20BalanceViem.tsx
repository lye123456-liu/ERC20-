'use client'

import { useState, useEffect } from 'react'
import {
  createPublicClient,
  http,
  erc20Abi,
  createWalletClient,
  parseUnits,
  formatUnits,
  custom,
} from 'viem'
import { sepolia } from 'viem/chains'

// const RPC_URL = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || 'https://rpc.sepolia.org'
const RPC_URL = 'https://sepolia.infura.io/v3/87bbb779d43f4535b3603bbd37ba8046'
// const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS as `0x${string}`
const CONTRACT_ADDRESS = '0xFBf75f65B26014aa41c6B583cC262514F7F69f2e'

const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(RPC_URL),
})

// 监听erc20转账事件
interface TransferEvent {
  from: string
  to: string
  value: bigint
  transactionHash: string
}

export default function Erc20BalanceViem() {
  // 查询erc20 账户余额，函数balanceOf(address)，需要输入地址，输出余额
  const [address, setAddress] = useState('')
  const [balance, setBalance] = useState<string | null>(null)
  const [symbol, setSymbol] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 查询erc20 函数transfer，输入地址和金额，输出交易hash
  const [to, setTo] = useState('') // 转账接收地址
  const [amount, setAmount] = useState('') // 金额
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
      const [balanceResult, decimalsResult, symbolResult] = await Promise.all([
        publicClient.readContract({
          address: CONTRACT_ADDRESS,
          abi: erc20Abi,
          functionName: 'balanceOf',
          args: [address as `0x${string}`],
        }),
        publicClient.readContract({
          address: CONTRACT_ADDRESS,
          abi: erc20Abi,
          functionName: 'decimals',
        }),
        publicClient.readContract({
          address: CONTRACT_ADDRESS,
          abi: erc20Abi,
          functionName: 'symbol',
        }),
      ])

      const formattedBalance = formatUnits(
        balanceResult as bigint,
        decimalsResult as number,
      )
      setBalance(formattedBalance)
      setSymbol(symbolResult as string)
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

      const [address] = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })

      const walletClient = createWalletClient({
        chain: sepolia,
        transport: custom(window.ethereum),
      })

      const decimals = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: erc20Abi,
        functionName: 'decimals',
      })

      const txHash = await walletClient.writeContract({
        account: address as `0x${string}`,
        address: CONTRACT_ADDRESS,
        abi: erc20Abi,
        functionName: 'transfer',
        args: [to as `0x${string}`, parseUnits(amount, decimals as number)],
      })

      setHash(txHash)
      setIsPending(false)
      setIsConfirming(true)

      await publicClient.waitForTransactionReceipt({ hash: txHash })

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

    const unwatch = publicClient.watchContractEvent({
      address: CONTRACT_ADDRESS,
      abi: erc20Abi,
      eventName: 'Transfer',
      onLogs: (logs) => {
        const newEvents = logs.map((log) => ({
          from: log.args.from || '',
          to: log.args.to || '',
          value: log.args.value || BigInt(0),
          transactionHash: log.transactionHash,
        })) as TransferEvent[]
        setEvents((prev) => [...newEvents, ...prev])
      },
    })

    return unwatch
  }, [])

  return (
    <div>
      <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
        <h2 className="text-xl font-bold mb-4">3. 查询 ERC20 余额 (Viem)</h2>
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
                  {parseFloat(balance).toFixed(4)} {symbol}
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
        <h2 className="text-xl font-bold mb-4">4. ERC20 Token 转账 (Viem)</h2>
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
        <h2 className="text-xl font-bold mb-4">
          5. 监听 ERC20 Transfer 事件 (Viem)
        </h2>
        {!CONTRACT_ADDRESS ? (
          <p className="text-red-500">
            请先设置 NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS 环境变量
          </p>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              实时监听该合约的 Transfer 事件...
            </p>
            {events.length > 0 ? (
              <div className="space-y-3">
                {events.map((event, index) => (
                  <div
                    key={index}
                    className="p-3 bg-gray-50 rounded border border-gray-200"
                  >
                    <div className="text-xs space-y-1">
                      <p>
                        <span className="font-medium">From:</span> {event.from}
                      </p>
                      <p>
                        <span className="font-medium">To:</span> {event.to}
                      </p>
                      <p>
                        <span className="font-medium">Value:</span>{' '}
                        {event.value.toString()}
                      </p>
                      <p className="text-gray-400">
                        Tx: {event.transactionHash}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 italic">
                暂无事件，进行一笔转账来测试！
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
