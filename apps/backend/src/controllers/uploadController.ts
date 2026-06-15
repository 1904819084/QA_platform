import { Inject } from '@gulux/gulux';
import { Controller, Files, Post, Res, type HTTPResponse } from '@gulux/gulux/application-http';
import UploadService from '../services/uploadService';

@Controller({ path: '/tasks' })
export default class UploadController {
  @Inject(UploadService)
  private readonly uploadService!: UploadService;

  @Post('/upload')
  public async upload(@Files() files: unknown, @Res() res: HTTPResponse) {
    const task = await this.uploadService.createUploadTask(
      files as Parameters<UploadService['createUploadTask']>[0],
    );
    res.status = 201;
    return { task };
  }
}
