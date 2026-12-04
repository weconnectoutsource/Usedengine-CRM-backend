import { sequelize } from '../config/database'
import Setting from '../models/setting'

export const readSection = async (section: string): Promise<Map<string, string | null>> => {
  const rows = await Setting.findAll({ where: { section } })
  return new Map(rows.map((row) => [row.key, row.value]))
}

export const writeSection = async (
  section: string,
  values: Record<string, string | null>,
  createdBy?: number | null
): Promise<void> => {
  await sequelize.transaction(async (transaction) => {
    for (const [key, value] of Object.entries(values)) {
      const row = await Setting.findOne({
        where: { section, key },
        paranoid: false,
        transaction,
      })
      if (!row) {
        await Setting.create(
          { section, key, value, created_by: createdBy ?? null },
          { transaction }
        )
        continue
      }
      if (row.deletedAt) await row.restore({ transaction })
      if (row.value !== value) await row.update({ value }, { transaction })
    }
  })
}
