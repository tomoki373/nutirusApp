import { Global, Module } from '@nestjs/common';
import { DrizzleService } from './infrastructure/drizzle/drizzle.service';

@Global()
@Module({
  providers: [DrizzleService],
  exports: [DrizzleService]
})
export class DrizzleModule {}
