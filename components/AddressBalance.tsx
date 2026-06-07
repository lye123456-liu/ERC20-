/* eslint-disable @typescript-eslint/no-unused-vars */
 
'use client'

import { useState } from 'react'
import { useAccount, useBalance } from 'wagmi'
import { sepolia } from 'wagmi/chains';
import { formatEther } from 'viem';
// 合约地址
// const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS as `0x${string}`
// const CONTRACT_ADDRESS = '0xFBf75f65B26014aa41c6B583cC262514'

// export default function AdressBalance() {
//    const [rawAddress, setRawAddress] = useState('');
//    const [queryAddress, setQueryAddress] = useState('');
//    const { data, isLoading, isError } = useBalance({
//         address: queryAddress.startsWith('0x') ? (queryAddress as `0x${string}`) : undefined,
//         // chainId: sepolia.id,
//     });

//     const handleQuery = () => {
//         if (rawAddress.trim()) {
//             setQueryAddress(rawAddress);
//         }
//     };

//     if (isLoading) return <div>Loading...</div>;
//     if (isError) return <div>Error fetching balance</div>;

//     return (
//         <div className="balance-container">
//             <div className="balance-input-group">
//                 <input
//                     className="balance-input"
//                     value={rawAddress}
//                     onChange={(e) => setRawAddress(e.target.value)}
//                     placeholder="输入钱包地址（0x开头）"
//                     onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
//                 />
//                 <button className="balance-button" onClick={handleQuery}>
//                     查询
//                 </button>
//             </div>
//             {data && (
//                 <p className="balance-text">
//                     💰 余额: <span className="balance-value">{formatEther(data.value)} {data.symbol}</span>
//                 </p>
//             )}
//         </div>
//     );
// }

export default function AdressBalance() {
  const { address } = useAccount();
  const [queryAddress, setQueryAddress] = useState<string>('');
  const { data: balance, isLoading, refetch } = useBalance({
    address: (queryAddress as `0x${string}`) || address,
  });

  const handleQuery = () => {
    refetch();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">1. 查询 ETH 余额</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">地址</label>
          <input
            type="text"
            placeholder="输入地址查询，默认当前钱包"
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
        {isLoading && <p>加载中...</p>}
        {balance && (
          <div className="mt-4 p-4 bg-gray-100 rounded">
            <p>余额: {formatEther(balance.value)} {balance.symbol}</p>
          </div>
        )}
      </div>
    </div>
  );
}
