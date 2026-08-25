import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IAirport extends Document {
  iata_code: string;
  name?: string;
  city?: string;
  country?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AirportSchema: Schema<IAirport> = new Schema(
  {
    iata_code: {
      type: String,
      required: [true, 'IATA code is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [3, 'IATA code must be exactly 3 characters'],
      maxlength: [3, 'IATA code must be exactly 3 characters'],
      match: [/^[A-Z]{3}$/, 'IATA code must consist of 3 uppercase letters only'],
    },
    name: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    country: {
      type: String,
      trim: true,
      default: 'India',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
AirportSchema.index({ iata_code: 1 }, { unique: true });

export const Airport: Model<IAirport> = mongoose.models.Airport || mongoose.model<IAirport>('Airport', AirportSchema);
export default Airport;
