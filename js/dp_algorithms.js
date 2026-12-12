/* ============================= DYNAMIC PROGRAMMING ============================= */
function parseKnapsackInput(input){
  const parts=String(input).split(';');
  if(parts.length!==2) throw new Error('Use weight:value pairs separated by commas, then ;capacity. Example: 2:3,3:4,4:5;5');
  const items=parts[0].split(',').map(part=>{
    const pair=part.trim().split(':').map(Number);
    if(pair.length!==2 || !Number.isInteger(pair[0]) || !Number.isInteger(pair[1]) || pair[0]<=0 || pair[1]<0) throw new Error('Each item must be weight:value with positive weight and non-negative value.');
    return {weight:pair[0],value:pair[1]};
  });
  const capacity=Number(parts[1].trim());
  if(!items.length || !Number.isInteger(capacity) || capacity<0 || capacity>30) throw new Error('Capacity must be an integer from 0 to 30.');
  if(items.length>8) throw new Error('Use no more than 8 items for a readable visualization.');
  return {items,capacity};
}

function framesKnapsack(_arr,input){
  let items,capacity;
  try { ({items,capacity}=parseKnapsackInput(input)); }
  catch(error){ return [{error:error.message,note:error.message,pyLine:1}]; }
  const dp=Array.from({length:items.length+1},()=>Array(capacity+1).fill(0));
  const frames=[];
  const snapshot=()=>dp.map(row=>[...row]);
  frames.push({dp:snapshot(),active:[0,0],items,capacity,note:`0/1 Knapsack: choose items with total weight at most ${capacity} and maximum total value. Each item can be used once.`,pyLine:1});
  frames.push({dp:snapshot(),active:[0,0],items,capacity,note:'Initialize the DP table with zeroes. With zero items, the best value is 0 for every capacity.',pyLine:3});
  for(let i=1;i<=items.length;i++){
    const item=items[i-1];
    for(let w=0;w<=capacity;w++){
      if(item.weight<=w){
        const include=item.value+dp[i-1][w-item.weight];
        const exclude=dp[i-1][w];
        dp[i][w]=Math.max(include,exclude);
        frames.push({dp:snapshot(),active:[i,w],items,capacity,note:`Item ${i} (weight ${item.weight}, value ${item.value}), capacity ${w}: include = ${include}, exclude = ${exclude}. Keep ${dp[i][w]}.`,pyLine:10});
      } else {
        dp[i][w]=dp[i-1][w];
        frames.push({dp:snapshot(),active:[i,w],items,capacity,note:`Item ${i} weighs ${item.weight}, which exceeds capacity ${w}; carry forward ${dp[i][w]}.`,pyLine:7});
      }
    }
  }
  frames.push({dp:snapshot(),active:[items.length,capacity],items,capacity,note:`Finished. Maximum value for capacity ${capacity} is ${dp[items.length][capacity]}.`,pyLine:11});
  return frames;
}

export { framesKnapsack, parseKnapsackInput };
