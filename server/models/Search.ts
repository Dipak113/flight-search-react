import mongoose, { Document, Schema, Model, Types } from 'mongoose';

export interface ISearch extends Document {
  source_airport_id: Types.ObjectId;
  destination_airport_id: Types.ObjectId;
  travel_date: string; // YYYY-MM-DD format
  search_timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SearchSchema: Schema<ISearch> = new Schema(
  {
    source_airport_id: {
      type: Schema.Types.ObjectId,
      ref: 'Airport',
      required: [true, 'Source airport is required'],
    },
    destination_airport_id: {
      type: Schema.Types.ObjectId,
      ref: 'Airport',
      required: [true, 'Destination airport is required'],
    },
    travel_date: {
      type: String,
      required: [true, 'Travel date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Travel date must be in YYYY-MM-DD format'],
    },
    search_timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Validation rule: Source and destination cannot be the same
SearchSchema.pre('validate', function () {
  if (
    this.source_airport_id &&
    this.destination_airport_id &&
    this.source_airport_id.toString() === this.destination_airport_id.toString()
  ) {
    this.invalidate('destination_airport_id', 'Source and destination airports cannot be the same');
  }
});

// Indexes for query performance
SearchSchema.index({ source_airport_id: 1, destination_airport_id: 1, travel_date: 1 });
SearchSchema.index({ createdAt: -1 });

export const Search: Model<ISearch> = mongoose.models.Search || mongoose.model<ISearch>('Search', SearchSchema);
export default Search;
