import { DashboardFrotaServico } from '../../servico/frota/dashboard/dashboardFrotaServico.js'
import { RelatoriosFrotaServico } from '../../servico/frota/dashboard/relatoriosFrotaServico.js'
import { HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'

class DashboardFrotaControlador {
  async dashboard(req, res, next) {
    try {
      const { dataInicio, dataFim, veiculoId } = req.query

      const servico = new DashboardFrotaServico()
      const resultado = await servico.executar({ dataInicio, dataFim, veiculoId })

      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }

  async relatorios(req, res, next) {
    try {
      const { tipoRelatorio, dataInicio, dataFim, veiculoId, formato = 'json' } = req.query

      const servico = new RelatoriosFrotaServico()
      const resultado = await servico.executar({
        tipoRelatorio,
        dataInicio,
        dataFim,
        veiculoId,
        formato,
      })

      if (resultado.formato === 'csv') {
        res.setHeader('Content-Type', 'text/csv; charset=utf-8')
        res.setHeader('Content-Disposition', `attachment; filename="${resultado.nomeArquivo}"`)
        return res.status(HTTP_STATUS_CODES.OK).send(resultado.conteudo)
      }

      return res.status(HTTP_STATUS_CODES.OK).json({ resultado })
    } catch (error) {
      next(error)
    }
  }
}

export { DashboardFrotaControlador }
