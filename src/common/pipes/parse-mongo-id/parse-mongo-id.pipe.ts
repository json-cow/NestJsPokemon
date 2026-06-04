import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { isValidObjectId } from 'mongoose';

@Injectable()
export class ParseMongoIdPipe implements PipeTransform {


  transform(value: string, metadata: ArgumentMetadata) {

    if( !isValidObjectId(value) ){
      throw new BadRequestException(`${value} is not valid mongoID`);
    }
    return value;
  }
}
