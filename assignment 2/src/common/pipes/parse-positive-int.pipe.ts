import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  ParseIntPipe,
} from '@nestjs/common';

@Injectable()
export class ParsePositiveIntPipe extends ParseIntPipe {
  async transform(value: string, metadata: ArgumentMetadata): Promise<number> {
    const parsed = await super.transform(value, metadata);
    if (parsed < 1) {
      throw new BadRequestException(`${metadata.data ?? 'id'} must be a positive integer`);
    }
    return parsed;
  }
}
