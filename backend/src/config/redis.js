import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

const redisClient = createClient({
  url: process.env.REDIS_URL
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));
redisClient.on('connect', () => console.log('Redis Client Connected'));

export const connectRedis = async () => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
  } catch (error) {
    console.error(`Failed to connect to Redis: ${error.message}`);
  }
};

export const getCache = async (key) => {
  try {
    if (!redisClient.isOpen) return null;
    const value = await redisClient.get(key);
    if (value) {
      console.log(`[CACHE HIT] Key: ${key}`);
      return JSON.parse(value);
    }
    console.log(`[CACHE MISS] Key: ${key}`);
    return null;
  } catch (error) {
    console.error(`Redis Get Error: ${error.message}`);
    return null;
  }
};

export const setCache = async (key, value, ttlSeconds) => {
  try {
    if (!redisClient.isOpen) return;
    await redisClient.set(key, JSON.stringify(value), {
      EX: ttlSeconds
    });
    console.log(`[CACHE SET] Key: ${key}, TTL: ${ttlSeconds}s`);
  } catch (error) {
    console.error(`Redis Set Error: ${error.message}`);
  }
};

export const deleteCache = async (key) => {
  try {
    if (!redisClient.isOpen) return;
    await redisClient.del(key);
    console.log(`[CACHE DEL] Key: ${key}`);
  } catch (error) {
    console.error(`Redis Delete Error: ${error.message}`);
  }
};

export const deleteCachePattern = async (pattern) => {
  try {
    if (!redisClient.isOpen) return;
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(keys);
      console.log(`[CACHE DEL PATTERN] Pattern: ${pattern} (${keys.length} keys invalidated)`);
    }
  } catch (error) {
    console.error(`Redis Delete Pattern Error: ${error.message}`);
  }
};

export default redisClient;
