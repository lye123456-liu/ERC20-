/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { useState } from 'react';
import { useAccount, useReadContract } from 'wagmi';
import { erc20Abi,formatUnits, parseUnits } from 'viem';
// 合约地址
// const contractAddress = process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS as `0x${string}`
const contractAddress = '0xFBf75f65B26014aa41c6B583cC262514F7F69f2e'
export default function ERC20Balance() {
  // 获取钱包的地址类似于useConnection 但已无法使用,用useAccount代替
  const connectedAddress = '';
  // const { address: connectedAddress } = useAccount();
  // 设置输入合约地址
  const [contractAddress, setContractAddress] = useState<string>(
    process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS || '0xFBf75f65B26014aa41c6B583cC262514F7F69f2e'
  );
  // 设置输入钱包地址
  const [queryAddress, setQueryAddress] = useState<string>('');
// 使用useReadContract 读取balanceOf
  const { data: balance, isLoading: balanceLoading, refetch } = useReadContract({
    abi: erc20Abi,
    address: contractAddress as `0x${string}`,
    functionName: 'balanceOf',
    args: [(queryAddress as `0x${string}`) || connectedAddress || '0x'],
    query: { enabled: !!contractAddress && (!!queryAddress || !!connectedAddress) },
  });
// 可选，同时获取代币名称和符号，位数
  const { data: decimals } = useReadContract({
    abi: erc20Abi,
    address: contractAddress as `0x${string}`,
    functionName: 'decimals',
    query: { enabled: !!contractAddress },
  });

  const { data: symbol } = useReadContract({
    abi: erc20Abi,
    address: contractAddress as `0x${string}`,
    functionName: 'symbol',
    query: { enabled: !!contractAddress },
  });
  
  // 格式钱包余额 （考虑小数位数） Number(balance) / Math.pow(10, decimals)
  // const formattedBalance = balance && decimals ? formatUnits(balance, decimals) : '0';  
  const formattedBalance = balance && decimals ? (Number(balance)/10 ** Number(decimals)).toString() : balance?.toString() || '0';  
  console.log(balance)
  const handleQuery = () => {
    refetch(); // 刷新erc20余额
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">2. 查询 ERC20 余额</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">合约地址</label>
          <input
            type="text"
            placeholder="0x..."
            value={contractAddress}
            onChange={(e) => setContractAddress(e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">查询地址</label>
          <input
            type="text"
            placeholder="输入地址，默认当前钱包"
            value={queryAddress}
            onChange={(e) => setQueryAddress(e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
          />
        </div>
        <button
          onClick={handleQuery}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          查询余额
        </button>
        {balanceLoading && <p>加载中...</p>}
        {balance !== undefined && decimals !== undefined && (
          <div className="mt-4 p-4 bg-gray-100 rounded">
            <p>余额: {formattedBalance} {symbol || 'Tokens'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
