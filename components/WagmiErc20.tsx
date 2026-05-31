/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState } from 'react'
import {
  useAccount,
  useReadContract,
  useWatchContractEvent,
  useWriteContract,
} from 'wagmi'
import { erc20Abi, formatUnits, parseUnits } from 'viem'
// 代币地址
const TOKEN_ADDRESS = '0xFBf75f65B26014aa41c6B583cC262514F7F69f2e'

export default function WagmiErc20() {
  const { address: connectedAddress, isConnected } = useAccount()
  const [customAddress, setCustomAddress] = useState('')
  const [recipient, setRecipient] = useState('')
  const [txPending, setTxPending] = useState(false)
  // const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('')
  const [txHash, setTxHash] = useState<string | null>(null)
  const [events, setEvents] = useState<
    Array<{ from: string; to: string; value: string; txHash: string }>
  >([])

  const targetAddress = customAddress.trim() || connectedAddress
  // 使用 useReadContract 读取 balanceOf
  const {
    data: balance,
    isLoading,
    error,
    refetch,
  } = useReadContract({
    address: TOKEN_ADDRESS as `0x${string}`,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: targetAddress ? [targetAddress as `0x${string}`] : undefined,
    query: {
      enabled: !!targetAddress, // 只在有地址时查询
    },
  })

  // 可选：同时获取代币名称和符号（用于展示）
  const { data: tokenName } = useReadContract({
    address: TOKEN_ADDRESS,
    abi: erc20Abi,
    functionName: 'name',
  })
  const { data: tokenSymbol } = useReadContract({
    address: TOKEN_ADDRESS,
    abi: erc20Abi,
    functionName: 'symbol',
  })
  const { data: decimals } = useReadContract({
    address: TOKEN_ADDRESS,
    abi: erc20Abi,
    functionName: 'decimals',
  })

  // 格式化余额（考虑小数位数）
  const formattedBalance =
    balance && decimals
      ? (Number(balance) / 10 ** Number(decimals)).toString()
      : balance?.toString()

  const { writeContract } = useWriteContract()

  useWatchContractEvent({
    address: TOKEN_ADDRESS,
    abi: erc20Abi,
    eventName: 'Transfer',
    onLogs(logs) {
      // 新事件添加到列表顶部
      const newEvents = logs.map((log) => {
        // 解码事件参数（wagmi 已自动解码到 args）
        const args = log.args
        return {
          from: args.from as string,
          to: args.to as string,
          value: args.value
            ? formatUnits(args.value as bigint, decimals || 18)
            : '0',
          txHash: log.transactionHash,
        }
      })
      setEvents((prev) => [...newEvents, ...prev])
    },
  })

  const handleTransfer = async () => {
    if (!connectedAddress) {
      alert('请先连接钱包')
      return
    }
    if (!recipient.trim() || !amount.trim()) {
      alert('请填写接收地址和金额')
      return
    }
    try {
      setTxPending(true)
      const decimalsValue = decimals ?? 18
      const value = parseUnits(amount, Number(decimalsValue))
      writeContract({
        address: TOKEN_ADDRESS as `0x${string}`,
        abi: erc20Abi,
        functionName: 'transfer',
        args: [recipient as `0x${string}`, value],
      })
      setRecipient('')
      setAmount('')
      alert('转账已提交')
    } catch (err) {
      console.error(err)
      alert('转账失败')
    } finally {
      setTxPending(false)
    }
  }
  // const setTxHash = () => {
  //   return txHash
  // }
  return (
    <div className="p-4 border rounded-md">
      <h2 className="text-xl font-bold mb-2">ERC-20 余额查询</h2>
      <p className="text-sm text-gray-500 mb-2">合约地址: {TOKEN_ADDRESS}</p>

      {!isConnected && <p className="text-yellow-600">请先连接钱包</p>}

      <div className="mb-4">
        <label className="block text-sm font-medium">
          地址 (可选，留空则使用连接地址)
        </label>
        <input
          type="text"
          placeholder="0x..."
          value={customAddress}
          onChange={(e) => setCustomAddress(e.target.value)}
          className="mt-1 block w-full border rounded-md p-2"
        />
      </div>

      {targetAddress && (
        <div className="space-y-2">
          <p>
            <strong>查询地址:</strong> {targetAddress}
          </p>
          <p>
            <strong>代币名称:</strong> {tokenName || '...'}
          </p>
          <p>
            <strong>代币符号:</strong> {tokenSymbol || '...'}
          </p>

          {isLoading && <p>加载中...</p>}
          {error && <p className="text-red-600">错误: {error.message}</p>}
          {balance !== undefined && !isLoading && (
            <p>
              <strong>余额:</strong> {formattedBalance} {tokenSymbol || ''}
            </p>
          )}
          <button onClick={() => refetch()} className="text-blue-500 underline">
            刷新
          </button>
        </div>
      )}
      <div className="border-t pt-4">
        <h3 className="font-semibold mb-2">转账</h3>
        <div className="space-y-2">
          <input
            type="text"
            placeholder="接收地址 (0x...)"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="w-full border rounded p-2"
          />
          <input
            type="text"
            placeholder={`金额 (${tokenSymbol})`}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border rounded p-2"
          />
          <button
            onClick={handleTransfer}
            disabled={txPending}
            className="bg-green-500 text-white px-4 py-2 rounded disabled:bg-gray-400"
          >
            {txPending ? '转账中...' : '转账'}
          </button>
          {txHash && (
            <p className="text-sm">
              交易哈希:{' '}
              <a
                href={`https://sepolia.etherscan.io/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 underline"
              >
                {txHash.slice(0, 10)}...
              </a>
            </p>
          )}
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Transfer 事件实时监听</h3>
        {events.length === 0 ? (
          <p className="text-gray-500">暂无事件，等待转账...</p>
        ) : (
          <div className="border rounded overflow-auto max-h-64">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">From</th>
                  <th className="p-2 text-left">To</th>
                  <th className="p-2 text-left">Value</th>
                  <th className="p-2 text-left">Tx Hash</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="p-2 truncate max-w-25">{ev.from}</td>
                    <td className="p-2 truncate max-w-25">{ev.to}</td>
                    <td className="p-2">{ev.value}</td>
                    <td className="p-2">
                      <a
                        href={`https://sepolia.etherscan.io/tx/${ev.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500"
                      >
                        {ev.txHash.slice(0, 6)}...
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
