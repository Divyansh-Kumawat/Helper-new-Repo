import { Request, Response } from 'express';
import Service from '../models/Service';
import { logger } from '../utils/logger';

// Get all services
export const getAllServices = async (req: Request, res: Response) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;

    const filter: any = { isActive: true };
    
    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const services = await Service.find(filter)
      .sort({ name: 1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Service.countDocuments(filter);

    res.json({
      services,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    logger.error('Get all services error:', error);
    res.status(500).json({ message: 'Server error fetching services' });
  }
};

// Get service by ID
export const getServiceById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    res.json({ service });
  } catch (error) {
    logger.error('Get service by ID error:', error);
    res.status(500).json({ message: 'Server error fetching service' });
  }
};

// Create service (Admin only)
export const createService = async (req: Request, res: Response) => {
  try {
    const {
      name,
      category,
      description,
      basePrice,
      duration,
      requirements
    } = req.body;

    const service = new Service({
      name,
      category,
      description,
      basePrice,
      duration,
      requirements
    });

    await service.save();

    logger.info(`New service created: ${service.name}`);

    res.status(201).json({
      message: 'Service created successfully',
      service
    });
  } catch (error) {
    logger.error('Create service error:', error);
    res.status(500).json({ message: 'Server error creating service' });
  }
};

// Update service (Admin only)
export const updateService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const service = await Service.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    logger.info(`Service updated: ${id}`);

    res.json({
      message: 'Service updated successfully',
      service
    });
  } catch (error) {
    logger.error('Update service error:', error);
    res.status(500).json({ message: 'Server error updating service' });
  }
};

// Delete service (Admin only)
export const deleteService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const service = await Service.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    logger.info(`Service deactivated: ${id}`);

    res.json({
      message: 'Service deactivated successfully'
    });
  } catch (error) {
    logger.error('Delete service error:', error);
    res.status(500).json({ message: 'Server error deleting service' });
  }
};

// Seed initial services
export const seedServices = async () => {
  try {
    const existingServices = await Service.countDocuments();
    if (existingServices > 0) {
      logger.info('Services already exist, skipping seed');
      return;
    }

    const services = [
      // Professional Services
      {
        name: 'Plumbing',
        category: 'professional',
        description: 'Professional plumbing services including pipe repair, installation, and maintenance',
        basePrice: { min: 500, max: 1500 },
        duration: 120,
        requirements: ['Tools', 'Experience', 'License']
      },
      {
        name: 'Electrical Work',
        category: 'professional',
        description: 'Electrical installation, repair, and maintenance services',
        basePrice: { min: 400, max: 1200 },
        duration: 90,
        requirements: ['Tools', 'Certification', 'Experience']
      },
      {
        name: 'AC Repair',
        category: 'professional',
        description: 'Air conditioning repair, installation, and maintenance',
        basePrice: { min: 600, max: 2000 },
        duration: 150,
        requirements: ['Tools', 'Certification', 'Experience']
      },
      {
        name: 'Home Cleaning',
        category: 'professional',
        description: 'Professional home cleaning services',
        basePrice: { min: 300, max: 800 },
        duration: 180,
        requirements: ['Cleaning supplies', 'Experience']
      },
      {
        name: 'Painting',
        category: 'professional',
        description: 'Interior and exterior painting services',
        basePrice: { min: 800, max: 2500 },
        duration: 480,
        requirements: ['Tools', 'Materials', 'Experience']
      },
      {
        name: 'Carpentry',
        category: 'professional',
        description: 'Furniture repair, installation, and custom woodwork',
        basePrice: { min: 600, max: 2000 },
        duration: 240,
        requirements: ['Tools', 'Materials', 'Experience']
      },

      // Casual Services
      {
        name: 'House Cleaning',
        category: 'casual',
        description: 'Basic house cleaning and organizing',
        basePrice: { min: 200, max: 500 },
        duration: 120,
        requirements: ['Basic cleaning supplies']
      },
      {
        name: 'Gardening',
        category: 'casual',
        description: 'Garden maintenance, watering, and basic landscaping',
        basePrice: { min: 300, max: 800 },
        duration: 180,
        requirements: ['Basic tools']
      },
      {
        name: 'Car Washing',
        category: 'casual',
        description: 'Car cleaning and washing services',
        basePrice: { min: 200, max: 500 },
        duration: 60,
        requirements: ['Cleaning supplies']
      },
      {
        name: 'Package Delivery',
        category: 'casual',
        description: 'Local package and document delivery',
        basePrice: { min: 100, max: 300 },
        duration: 60,
        requirements: ['Transportation']
      },
      {
        name: 'Grocery Shopping',
        category: 'casual',
        description: 'Grocery shopping and delivery service',
        basePrice: { min: 150, max: 400 },
        duration: 90,
        requirements: ['Transportation']
      },
      {
        name: 'Pet Walking',
        category: 'casual',
        description: 'Pet walking and basic pet care',
        basePrice: { min: 200, max: 600 },
        duration: 60,
        requirements: ['Pet handling experience']
      }
    ];

    await Service.insertMany(services);
    logger.info('Services seeded successfully');
  } catch (error) {
    logger.error('Seed services error:', error);
  }
};