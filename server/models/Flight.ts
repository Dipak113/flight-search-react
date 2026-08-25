import mongoose, { Document, Schema, Model, Types } from 'mongoose';

export interface IFlight extends Document {
  search_id: Types.ObjectId;
  flight_number?: string;
  airline: string;
  departure_airport: string;
  arrival_airport: string;
  departure_time: Date;
  arrival_time: Date;
  duration_minutes: number;
  price: number;
  stops?: number;
  aircraft?: string;
  createdAt: Date;
  updatedAt: Date;
}

const FlightSchema: Schema<IFlight> = new Schema(
  {
    search_id: {
      type: Schema.Types.ObjectId,
      ref: 'Search',
      required: [true, 'Search ID reference is required'],
    },
    flight_number: {
      type: String,
      trim: true,
      default: function () {
        const airlines: Record<string, string> = {
          'IndiGo': '6E',
          'Air India': 'AI',
          'Vistara': 'UK',
          'Akasa Air': 'QP',
          'SpiceJet': 'SG',
          'AirAsia': 'I5',
        };
        const code = airlines[this.airline] || 'FL';
        return `${code}-${Math.floor(100 + Math.random() * 900)}`;
      },
    },
    airline: {
      type: String,
      required: [true, 'Airline is required'],
      trim: true,
    },
    departure_airport: {
      type: String,
      required: [true, 'Departure airport IATA code is required'],
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 3,
    },
    arrival_airport: {
      type: String,
      required: [true, 'Arrival airport IATA code is required'],
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 3,
    },
    departure_time: {
      type: Date,
      required: [true, 'Departure time is required'],
    },
    arrival_time: {
      type: Date,
      required: [true, 'Arrival time is required'],
    },
    duration_minutes: {
      type: Number,
      required: [true, 'Duration in minutes is required'],
      min: [1, 'Duration must be greater than 0 minutes'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    stops: {
      type: Number,
      default: 0,
      min: 0,
    },
    aircraft: {
      type: String,
      default: 'Airbus A320neo',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
FlightSchema.index({ search_id: 1 });
FlightSchema.index({ departure_airport: 1, arrival_airport: 1, departure_time: 1 });
FlightSchema.index({ price: 1 });
FlightSchema.index({ airline: 1 });

export const Flight: Model<IFlight> = mongoose.models.Flight || mongoose.model<IFlight>('Flight', FlightSchema);
export default Flight;
