/*
 * Copyright 2024 Larder Software Limited
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {
  LoggerService,
  RootConfigService,
} from '@backstage/backend-plugin-api';
import express, { Request, Response, NextFunction } from 'express';
import Router from 'express-promise-router';
import { WizClient, WizEntityAnnotations } from './WizClient';

export interface RouterOptions {
  logger: LoggerService;
  config: RootConfigService;
}

function validateWizConfig(config: any) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    const wizConfig = {
      clientId: config.getOptionalString('wiz.clientId'),
      clientSecret: config.getOptionalString('wiz.clientSecret'),
      tokenUrl: config.getOptionalString('wiz.tokenUrl'),
      apiUrl: config.getOptionalString('wiz.wizAPIUrl'),
    };

    if (!wizConfig.clientId || !wizConfig.clientSecret) {
      res.status(401).send({
        error: 'Not authenticated, missing Client Secret or Client ID.',
      });
      return;
    }

    if (!wizConfig.tokenUrl) {
      res.status(400).send({
        error: 'Missing token URL.',
      });
      return;
    }

    if (!wizConfig.apiUrl) {
      res.status(400).send({
        error: 'Missing API endpoint URL',
      });
      return;
    }

    next();
  };
}

export async function createRouter(
  options: RouterOptions,
): Promise<express.Router> {
  const { config } = options;

  const router = Router();
  const wizAuthClient = new WizClient(config);

  router.use(validateWizConfig(config));

  router.get('/wiz-issues/:projectId', async (req, res) => {
    try {
      await wizAuthClient.fetchAccessToken();
      const data = await wizAuthClient.getIssuesForProject(
        req.params.projectId,
      );
      if (!data || data.errors) {
        return res.status(200).send({
          error: data.errors[0].message,
        });
      }
      return res.status(200).json(data);
    } catch (error: any) {
      if (error.message.includes('401')) {
        return res.status(401).send({
          error: error.message,
        });
      }
      return res.status(error.statusCode).send({
        error:
          error.message ??
          'There was an error fetching issues for this project',
      });
    }
  });

  router.get('/wiz-issues', async (req, res) => {
    const first = (value: unknown) =>
      typeof value === 'string' && value ? value : undefined;
    const annotations: WizEntityAnnotations = {
      projectId: first(req.query.projectId),
      assetId: first(req.query.assetId),
      externalAssetId: first(req.query.externalAssetId),
      repositoryExternalId: first(req.query.repositoryExternalId),
    };

    if (!Object.values(annotations).some(Boolean)) {
      return res.status(400).send({
        error:
          'Provide one of projectId, assetId, externalAssetId or repositoryExternalId.',
      });
    }

    try {
      await wizAuthClient.fetchAccessToken();
      const data = await wizAuthClient.getIssuesForEntity(annotations);
      if (!data || data.errors) {
        return res.status(200).send({
          error: data?.errors?.[0]?.message ?? 'Unable to fetch Wiz issues',
        });
      }
      return res.status(200).json(data);
    } catch (error: any) {
      if (error.message.includes('401')) {
        return res.status(401).send({ error: error.message });
      }
      return res.status(error.statusCode ?? 500).send({
        error:
          error.message ?? 'There was an error fetching issues for this entity',
      });
    }
  });

  return router;
}
