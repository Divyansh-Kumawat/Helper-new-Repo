import axios from 'axios';
import { logger } from '../utils/logger';
import { calculateDistance } from '../utils/helpers';

interface Coordinates {
  latitude: number;
  longitude: number;
}

interface LocationData {
  address: string;
  coordinates?: Coordinates;
  city?: string;
  state?: string;
  pincode?: string;
}

// Geocode address using Google Maps API
export const geocodeAddress = async (address: string): Promise<Coordinates | null> => {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      logger.warn('Google Maps API key not configured');
      return null;
    }

    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
    );

    if (response.data.status === 'OK' && response.data.results.length > 0) {
      const location = response.data.results[0].geometry.location;
      return {
        latitude: location.lat,
        longitude: location.lng
      };
    }

    return null;
  } catch (error) {
    logger.error('Geocoding error:', error);
    return null;
  }
};

// Find nearby helpers
export const findNearbyHelpers = async (
  userLocation: Coordinates,
  helperType: 'professional' | 'casual',
  maxDistance: number = 10 // kilometers
): Promise<any[]> => {
  try {
    const Helper = require('../models/Helper').default;
    
    // Get all available helpers of the specified type
    const helpers = await Helper.find({
      helperType,
      'availability.isAvailable': true,
      verificationStatus: 'approved',
      'location.coordinates.latitude': { $exists: true },
      'location.coordinates.longitude': { $exists: true }
    }).populate('userId', 'name phone avatar');

    // Filter by distance
    const nearbyHelpers = helpers.filter(helper => {
      if (!helper.location.coordinates) return false;
      
      const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        helper.location.coordinates.latitude,
        helper.location.coordinates.longitude
      );
      
      return distance <= maxDistance;
    });

    // Sort by distance and rating
    nearbyHelpers.sort((a, b) => {
      const distanceA = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        a.location.coordinates.latitude,
        a.location.coordinates.longitude
      );
      
      const distanceB = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        b.location.coordinates.latitude,
        b.location.coordinates.longitude
      );

      // Primary sort by distance, secondary by rating
      if (Math.abs(distanceA - distanceB) < 1) {
        return b.rating.average - a.rating.average;
      }
      return distanceA - distanceB;
    });

    return nearbyHelpers.map(helper => ({
      ...helper.toObject(),
      distance: calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        helper.location.coordinates.latitude,
        helper.location.coordinates.longitude
      )
    }));
  } catch (error) {
    logger.error('Find nearby helpers error:', error);
    return [];
  }
};

// Get location suggestions
export const getLocationSuggestions = async (query: string): Promise<string[]> => {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return [];
    }

    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(query)}&key=${apiKey}&components=country:in`
    );

    if (response.data.status === 'OK') {
      return response.data.predictions.map((prediction: any) => prediction.description);
    }

    return [];
  } catch (error) {
    logger.error('Location suggestions error:', error);
    return [];
  }
};