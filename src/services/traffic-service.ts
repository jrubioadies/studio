'use server';

/**
 * @fileOverview A service for getting simulated traffic information.
 */

/**
 * Simulates fetching real-time travel time between two points.
 * In a real application, this would call an API like Google Maps Distance Matrix.
 * @param origin The starting address.
 * @param destination The destination address.
 * @returns A promise that resolves to the estimated travel time in minutes.
 */
export async function getTravelTime(
  origin: string,
  destination: string
): Promise<number> {
  console.log(`Fetching travel time from ${origin} to ${destination}`);
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // In a real app, you'd use an API. Here, we'll return a pseudo-random time.
  // We'll use the length of the destination address to add some variability.
  const baseTime = 15; // Average time in minutes for a local delivery
  const variability = (destination.length % 10) * 2; // Add 0-18 minutes of variability
  const trafficFactor = new Date().getHours() > 17 ? 1.5 : 1; // Simulate evening rush hour

  const totalTime = Math.round((baseTime + variability) * trafficFactor);

  console.log(`Simulated travel time: ${totalTime} minutes`);
  return totalTime;
}
