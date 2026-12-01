import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true, sparse: true },
    sessionId: { type: String, default: null, index: true, sparse: true },
    items: {
      type: [
        new mongoose.Schema(
          {
            product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
            quantity: { type: Number, required: true, min: [1, 'Quantity must be at least 1'] },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model('Cart', cartSchema);
