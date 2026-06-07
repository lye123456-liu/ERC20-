'use client';

import { useState } from 'react';
import { useSendTransaction, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';

export default function SendETH() {
  const [toAddress, setToAddress] = useState<string>('');  // 接收地址
  const [amount, setAmount] = useState<string>(''); // 发送金额
  const { data: hash, sendTransaction, isPending, error } = useSendTransaction();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  const sendEth = async() => {
    // e.preventDefault();
    if (!toAddress || !amount) return;
    sendTransaction({
      to: toAddress as `0x${string}`,
    
      value: parseEther(amount),
    });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">5. 发送 ETH</h2>
      <div className="space-y-4">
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
          <label className="block text-sm font-medium mb-2">金额 (ETH)</label>
          <input
            type="number"
            placeholder="0.01"
            step="0.001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
          />
        </div>
        <button
          onClick={() => sendEth()}
          disabled={isPending || isConfirming}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
           {isPending ? '确认交易中...' : isConfirming ? '等待确认...' : '发送'}
        </button>
        {hash && <p className="text-sm text-blue-600">交易哈希: {hash}</p>}
        {isConfirming && <p className="text-sm text-yellow-600">等待确认...</p>}
        {isConfirmed && <p className="text-sm text-green-600">交易成功！</p>}
        {error && (
            <div className="p-4 bg-red-50 rounded text-red-600">
              错误: {error.message}
            </div>
          )}
      </div>
    </div>
  );
}
