/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { useState, useEffect } from 'react';
import { useWatchContractEvent } from 'wagmi';
import { erc20Abi, formatUnits } from 'viem';

interface TransferLog {
  from: string;
  to: string;
  value: bigint;
  decimals?: number;
}
const contractAddress = process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS  || '0xFBf75f65B26014aa41c6B583cC262514F7F69f2e'

export default function Erc20TransferEvents() {
  const [logs, setLogs] = useState<TransferLog[]>([]);
  const [decimals, setDecimals] = useState<number>(18);

  useWatchContractEvent({
    address: contractAddress as `0x${string}`,
    abi: erc20Abi,
    eventName: 'Transfer',
    enabled: !!contractAddress,
    onLogs: (newLogs) => {
      // 新事件添加到列表顶部
      const transfers = newLogs.map((log) => ({
        from: log.args.from || '',
        to: log.args.to || '',
        value: log.args.value ,
        decimals,
        transactionHash: log.transactionHash,
      })) as TransferLog[];
      setLogs((prev) => [...transfers, ...prev]);
    },
  });

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">3. 监听 Transfer 事件</h2>
      <div className="space-y-4">
        <div className="border rounded-md max-h-60 overflow-y-auto">
          {logs.length === 0 ? (
            <p className="p-4 text-gray-500 text-sm">等待 Transfer 事件...</p>
          ) : (
            <div className="divide-y">
              {logs.map((log, index) => (
                <div key={index} className="p-3 text-sm">
                  <p>
                    <span className="text-gray-600">From:</span> {log.from.slice(0, 10)}...
                    <span className="mx-2">→</span>
                    <span className="text-gray-600">To:</span> {log.to.slice(0, 10)}...
                  </p>
                  <p className="text-blue-600">
                    Value: {formatUnits(log.value, log.decimals || 18)} Tokens
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
