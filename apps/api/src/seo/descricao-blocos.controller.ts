import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Put, Query } from '@nestjs/common'
import { ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsObject, IsOptional, IsString, IsUUID, MaxLength, Min, ValidateNested } from 'class-validator'
import { CurrentUser, ReqContext, type RequestCtx } from '../common/decorators'
import type { AuthUser } from '../common/types'
import { DescricaoBlocosService } from './descricao-blocos.service'

class BlocosListQuery {
  @ApiPropertyOptional() @IsOptional() @IsIn(['PREVIA', 'GRAVADA', 'FORA_DO_PADRAO', 'DESFEITA', 'ERRO']) status?: string
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(120) busca?: string
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(1) pagina?: number
}

class BlocosGenerateDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(120) busca?: string
  @ApiPropertyOptional() @IsOptional() @IsBoolean() incluirGravadas?: boolean
}

class BlocosIdsDto {
  @ApiPropertyOptional() @IsOptional() @IsArray() @ArrayMaxSize(5000) @IsUUID('all', { each: true }) ids?: string[]
  @ApiPropertyOptional() @IsOptional() @IsBoolean() todos?: boolean
}

class BlocosCardDto {
  @ApiProperty() @IsString() @MaxLength(60) titulo!: string
  @ApiProperty() @IsString() @MaxLength(120) texto!: string
}

class BlocosFaqDto {
  @ApiProperty() @IsString() @MaxLength(120) pergunta!: string
  @ApiProperty() @IsString() @MaxLength(300) resposta!: string
}

class BlocosTextosDto {
  @ApiProperty({ type: [BlocosCardDto] }) @IsArray() @ArrayMaxSize(3) @ValidateNested({ each: true }) @Type(() => BlocosCardDto) cards!: BlocosCardDto[]
  @ApiProperty({ type: BlocosFaqDto }) @IsObject() @ValidateNested() @Type(() => BlocosFaqDto) faq!: BlocosFaqDto
}

class BlocosConfigDto {
  @ApiPropertyOptional() @IsOptional() @IsBoolean() aplicarEmNovos?: boolean
  @ApiPropertyOptional() @IsOptional() @IsBoolean() regravarForaDoPadrao?: boolean
  @ApiPropertyOptional({ type: BlocosTextosDto, description: 'Cartões e pergunta de "Antes de comprar" (título vazio = texto padrão)' }) @IsOptional() @ValidateNested() @Type(() => BlocosTextosDto) textos?: BlocosTextosDto
}

/** SEO do e-commerce › Descrição em blocos: prévia, aprovação, gravação na Magazord, desfazer e conferência diária. */
@ApiTags('SEO do e-commerce')
@Controller('seo-ecommerce/descricao-blocos')
export class DescricaoBlocosController {
  constructor(private readonly blocos: DescricaoBlocosService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() q: BlocosListQuery) {
    return this.blocos.list(user, { status: q.status, search: q.busca, page: q.pagina })
  }

  @Post('gerar')
  @HttpCode(200)
  generate(@CurrentUser() user: AuthUser, @Body() dto: BlocosGenerateDto) {
    return this.blocos.generate(user, { search: dto.busca, redoWritten: dto.incluirGravadas })
  }

  @Post('aprovar')
  @HttpCode(200)
  approve(@CurrentUser() user: AuthUser, @Body() dto: BlocosIdsDto, @ReqContext() ctx: RequestCtx) {
    return this.blocos.approve(user, { ids: dto.ids, all: dto.todos }, ctx)
  }

  @Post('desfazer')
  @HttpCode(200)
  undo(@CurrentUser() user: AuthUser, @Body() dto: BlocosIdsDto, @ReqContext() ctx: RequestCtx) {
    return this.blocos.undo(user, { ids: dto.ids, all: dto.todos }, ctx)
  }

  @Post('conferir')
  @HttpCode(200)
  check(@CurrentUser() user: AuthUser) {
    return this.blocos.checkNow(user)
  }

  @Post('parar')
  @HttpCode(200)
  stop(@CurrentUser() user: AuthUser) {
    return this.blocos.stop(user)
  }

  @Put('config')
  config(@CurrentUser() user: AuthUser, @Body() dto: BlocosConfigDto, @ReqContext() ctx: RequestCtx) {
    return this.blocos.saveConfig(user, { autoNew: dto.aplicarEmNovos, regravarForaDoPadrao: dto.regravarForaDoPadrao, textos: dto.textos }, ctx)
  }

  @Get(':id')
  get(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.blocos.get(user, id)
  }
}
