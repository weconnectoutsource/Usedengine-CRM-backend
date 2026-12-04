import type { Schema } from 'joi'
import j2s from 'joi-to-swagger'
import { activityListQueryValidation } from './activityValidation'
import {
  generateOtpValidation,
  loginValidation,
  refreshTokenValidation,
  resendOtpValidation,
  verifyOtpValidation,
} from './authValidation'
import { sendMailValidation } from './mailValidation'
import { leadListQueryValidation, leadParamsValidation } from './leadValidation'
import {
  roleCreateValidation,
  roleParamsValidation,
  rolePermissionsValidation,
  roleUpdateValidation,
  userRoleParamsValidation,
  userRolesValidation,
} from './rbacValidation'
import { mySmtpSettingsValidation, ringCentralSettingsValidation, smtpSettingsValidation } from './settingValidation'
import {
  sourceCreateValidation,
  sourceListQueryValidation,
  sourceParamsValidation,
  sourceUpdateValidation,
} from './sourceValidation'
import {
  stageCreateValidation,
  stageListQueryValidation,
  stageParamsValidation,
  stageUpdateValidation,
} from './stageValidation'
import {
  userCreateValidation,
  userListQueryValidation,
  userParamsValidation,
  userUpdateValidation,
} from './userValidation'

const validationSchemas: Schema[] = [
  activityListQueryValidation,
  loginValidation,
  verifyOtpValidation,
  resendOtpValidation,
  generateOtpValidation,
  refreshTokenValidation,
  smtpSettingsValidation,
  mySmtpSettingsValidation,
  ringCentralSettingsValidation,
  sendMailValidation,
  stageListQueryValidation,
  stageParamsValidation,
  stageCreateValidation,
  stageUpdateValidation,
  sourceListQueryValidation,
  sourceParamsValidation,
  sourceCreateValidation,
  sourceUpdateValidation,
  leadListQueryValidation,
  leadParamsValidation,
  userCreateValidation,
  userUpdateValidation,
  userParamsValidation,
  userListQueryValidation,
  roleCreateValidation,
  roleUpdateValidation,
  roleParamsValidation,
  rolePermissionsValidation,
  userRoleParamsValidation,
  userRolesValidation,
]

export const buildJoiSwaggerSchemas = (): Record<string, unknown> => {
  const schemas: Record<string, unknown> = {}
  let components: Record<string, Record<string, unknown>> = {}

  for (const schema of validationSchemas) {
    const result = j2s(schema, components)
    if (result.components?.schemas) {
      Object.assign(schemas, result.components.schemas)
      components = {
        ...components,
        schemas: {
          ...components.schemas,
          ...result.components.schemas,
        },
      }
    }
  }

  return schemas
}
