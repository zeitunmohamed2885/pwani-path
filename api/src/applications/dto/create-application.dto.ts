
import {
  IsOptional,
  IsString,
  IsUrl,
  MinLength,
} from 'class-validator';

export class CreateApplicationDto {
  @IsString()
  @MinLength(20)
  coverNote: string;

  @IsOptional()
  @IsUrl()
  resumeUrl?: string;
}
