const cache=new Map();
export function cacheGet(key){const x=cache.get(key);if(!x)return null;if(x.expiresAt<=Date.now()){cache.delete(key);return null;}return x.value;}
export function cacheSet(key,value,ttlSeconds=30){cache.set(key,{value,expiresAt:Date.now()+ttlSeconds*1000});}
export function invalidateEventCatalogue(){cache.delete('events:catalogue:v1');}
export function clearCache(){cache.clear();}
