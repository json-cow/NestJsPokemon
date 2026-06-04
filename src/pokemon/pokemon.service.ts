import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { isValidObjectId, Model } from 'mongoose';
import { Pokemon } from './entities/pokemon.entity';
import { InjectModel } from '@nestjs/mongoose';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PokemonService {

  private defaultLimit:number = 0;

  constructor( 
    @InjectModel(Pokemon.name)
    private readonly pokemonModel:Model<Pokemon>,
    private readonly configService:ConfigService
    ){

      const limit:number = configService.get<number>('defaultLimit')!;

      this.defaultLimit = limit;
      
    }


 async create(createPokemonDto: CreatePokemonDto) {

    createPokemonDto.name  = createPokemonDto.name.toLocaleLowerCase();

    try {

       const pokemon = await this.pokemonModel.create(createPokemonDto);

    return pokemon;
      
    } catch (error:any) {
      
      this.handleExceptions(error);
    }

   

  }

  findAll(paginationDto:PaginationDto) {

    const { limit = this.defaultLimit, offset = 0 } = paginationDto;

    return this.pokemonModel.find().limit(limit).skip(offset);
  }

  async findOne(id:string) {

    let pokemon:Pokemon | undefined = undefined;

    if( !isNaN(+id)){
      pokemon = await this.pokemonModel.findOne({ no:+id }) as Pokemon;
    }

    if( isValidObjectId(id)){
      pokemon = await this.pokemonModel.findOne({ _id: id }) as Pokemon;
    }


    if(pokemon == undefined) throw new NotFoundException("not found pokemon with id " + id);

    return  pokemon;
  }

  async update(id: string, updatePokemonDto: UpdatePokemonDto) {

    const pokemon = await this.findOne(id);

    if( updatePokemonDto.name )
      updatePokemonDto.name = updatePokemonDto.name.toLocaleLowerCase();

    try {
       await pokemon.updateOne( updatePokemonDto, {new:true});
    } catch (error:any) {
     this.handleExceptions(error);
    }

   

    return {...pokemon.toJSON(), ...updatePokemonDto }
  }

  async remove(id:string) {

    /*
    const pokemon = await this.findOne(id);

    await pokemon.deleteOne();
*/

 const { deletedCount } =  await this.pokemonModel.deleteOne({_id:id});

 if( deletedCount === 0  ) throw new BadRequestException(`pokemon with id ${ id } not found`);


return;
   
  }


  private handleExceptions( error:any ){
    if( error.code === 11000 ){
        throw new BadRequestException(`poken exists in db with id ${JSON.stringify(error.keyValue )}`);
      }

      throw new InternalServerErrorException(`Can't create pokemon - check servers logs`);
  }
}
