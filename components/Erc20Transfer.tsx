'use client';

import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { parseUnits, erc20Abi } from 'viem';

// const contractAddress = process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS as `0x${string}`
const contractAddress = '0xFBf75f65B26014aa41c6B583cC262514F7F69f2e'

export default function Erc20Transfer() {
  const [toAddress, setToAddress] = useState<string>('');
  const [amount, setAmount] = useState<string>('');

  const { data: decimals } = useReadContract({
    abi: erc20Abi,
    address: contractAddress as `0x${string}`,
    functionName: 'decimals',
    query: { enabled: !!contractAddress },
  });

  const { data: hash, writeContract, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  const handleTransfer = async () => {
    // e.preventDefault();
    if (!contractAddress || !toAddress || !amount || !decimals) return;
    writeContract({
      abi: erc20Abi,
      address: contractAddress as `0x${string}`,
      functionName: 'transfer',
      args: [toAddress as `0x${string}`, parseUnits(amount, decimals)],
    });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">4. ERC20 转账</h2>
      <form className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">接收地址</label>
          <input
            type="text"
            placeholder="0x..."
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">转账金额</label>
          <input
            type="text"
            placeholder="100"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
          />
        </div>
        <button
          onClick={handleTransfer}
          disabled={isPending || isConfirming }
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50"
        >
          {isPending ? '确认交易中...' : isConfirming ? '等待确认...' : '转账'}
        </button>
        {hash && <p className="text-sm text-blue-600">交易哈希: {hash}</p>}
        {isConfirming && <p className="text-sm text-yellow-600">等待确认...</p>}
        {isConfirmed && <p className="text-sm text-green-600">转账成功！</p>}
        {error && (
            <div className="p-4 bg-red-50 rounded text-red-600">
              错误: {error.message}
            </div>
          )}
      </form>
    </div>
  );
}
