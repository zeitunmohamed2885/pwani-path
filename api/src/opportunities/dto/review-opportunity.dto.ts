
import {
  IsBoolean,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class ReviewOpportunityDto {
  @IsBoolean()
  approved: boolean;

  @IsOptional()
  @IsString()
  @MinLength(5)
  rejectionReason?: string;
}

