import jwt from 'jsonwebtoken' // ← ADICIONE ESTA IMPORTAÇÃO
import {
  ERRO_MSG_AUTENTICADOR,
  HTTP_STATUS_CODES,
} from '../config/httpStatusCodes.js'

function autenticadorMiddleware(req, res, next) {
  const autCabecalho = req.headers.authorization

  if (!autCabecalho) {
    return res.status(HTTP_STATUS_CODES.UNAUTHORIZED).json({
      sucesso: false,
      erro: {
        mensagem: ERRO_MSG_AUTENTICADOR.TOKEN_AUSENTE,
        codigo: 'TOKEN_AUSENTE',
      },
      message: ERRO_MSG_AUTENTICADOR.TOKEN_AUSENTE,
    })
  }

  // Remove o prefixo "Bearer " de forma insensível a maiúsculas/minúsculas e espaços extras
  const token = autCabecalho.replace(/^Bearer\s+/i, '').trim()

  try {
    const decodificado = jwt.verify(token, process.env.JWT_SECRETA)
    req.user = decodificado // { id, usuario, nivelAcesso }
    next()
  } catch (error) {
    return res.status(HTTP_STATUS_CODES.UNAUTHORIZED).json({
      sucesso: false,
      erro: {
        mensagem: ERRO_MSG_AUTENTICADOR.TOKEN_INVALIDO,
        codigo: 'TOKEN_INVALIDO',
      },
      message: ERRO_MSG_AUTENTICADOR.TOKEN_INVALIDO,
    })
  }
}

export { autenticadorMiddleware }
