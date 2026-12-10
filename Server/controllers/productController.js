import Product from '../models/Product.js';
import recordAudit from '../utils/auditLogger.js';

export const getProducts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    if (req.query.q) {
      filter.$or = [
        { name: { $regex: req.query.q, $options: 'i' } },
        { description: { $regex: req.query.q, $options: 'i' } },
        { supplier: { $regex: req.query.q, $options: 'i' } },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.json({ products });
  } catch (error) {
    return next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.json({ product });
  } catch (error) {
    return next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const { name, category, price, unit, stock, supplier, description, imageUrl, isService } = req.body;
    if (!name || !category || !price || !description) {
      return res.status(400).json({ message: 'Product name, category, price, and description are required' });
    }

    let resolvedImage = imageUrl || '';
    if (req.file && !resolvedImage) {
      resolvedImage = `/uploads/${req.file.filename}`;
    }

    const product = await Product.create({
      name: name.trim(),
      category,
      price: Number(price),
      unit: unit || (category === 'Services' ? 'per session' : '1 unit'),
      stock: stock !== undefined ? Number(stock) : 50,
      supplier: supplier || 'AgriTech Certified Supply',
      description: description.trim(),
      imageUrl: resolvedImage,
      isService: Boolean(isService || category === 'Services' || category === 'Equipment'),
      createdBy: req.user._id,
    });

    await recordAudit({
      actor: req.user,
      action: 'PRODUCT_CREATED',
      targetType: 'Product',
      targetId: product._id,
      details: `Added ${product.category} item "${product.name}" (₹${product.price})`,
    });

    return res.status(201).json({ product });
  } catch (error) {
    return next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const fields = ['name', 'category', 'price', 'unit', 'stock', 'supplier', 'description', 'imageUrl', 'isService'];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        product[f] = f === 'price' || f === 'stock' ? Number(req.body[f]) : req.body[f];
      }
    }
    if (req.file) {
      product.imageUrl = `/uploads/${req.file.filename}`;
    }

    await product.save();
    await recordAudit({
      actor: req.user,
      action: 'PRODUCT_UPDATED',
      targetType: 'Product',
      targetId: product._id,
      details: `Updated product "${product.name}" (stock=${product.stock}, price=₹${product.price})`,
    });

    return res.json({ product });
  } catch (error) {
    return next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await product.deleteOne();
    await recordAudit({
      actor: req.user,
      action: 'PRODUCT_DELETED',
      targetType: 'Product',
      targetId: product._id,
      details: `Deleted product "${product.name}"`,
    });

    return res.json({ message: 'Product deleted successfully', id: product._id });
  } catch (error) {
    return next(error);
  }
};

