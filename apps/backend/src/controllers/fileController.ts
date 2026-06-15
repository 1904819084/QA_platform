import { Inject } from '@gulux/gulux';
import { Controller, Get, Param, Res, type HTTPResponse } from '@gulux/gulux/application-http';
import FileService from '../services/fileService';

@Controller({ path: '/files' })
export default class FileController {
  @Inject(FileService)
  private readonly fileService!: FileService;

  @Get('/:path')
  public async getFile(@Param('path') filePath: string, @Res() res: HTTPResponse) {
    const file = await this.fileService.readPublicFile(filePath);
    res.type = file.mimeType;
    res.body = file.buffer;
  }
}
