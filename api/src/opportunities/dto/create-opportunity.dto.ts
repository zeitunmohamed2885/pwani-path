import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import {
  ApplicationMethod,
  OpportunityType,
} from '../../generated/prisma/client.js';

export class CreateOpportunityDto {
  @IsString()
  @MinLength(5)
  title: string;

  @IsEnum(OpportunityType)
  type: OpportunityType;

  @IsString()
  @MinLength(2)
  location: string;

  @IsOptional()
  @IsBoolean()
  isRemote?: boolean;

  @IsString()
  @MinLength(20)
  description: string;

  @IsArray()
  @IsString({ each: true })
  requirements: string[];

  @IsArray()
  @IsString({ each: true })
  requiredSkills: string[];

  @IsArray()
  @IsString({ each: true })
  benefits: string[];

  @IsOptional()
  @IsString()
  stipendOrSalary?: string;

  @IsDateString()
  deadline: string;

  @IsEnum(ApplicationMethod)
  applicationMethod: ApplicationMethod;

  @IsOptional()
  @IsUrl()
  externalApplicationUrl?: string;

  @IsOptional()
  @IsEmail()
  applicationEmail?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100000)
  slotsAvailable?: number;
}
