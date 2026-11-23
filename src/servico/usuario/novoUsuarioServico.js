import bcrypt from 'bcryptjs'
import { ERRO_MSG_USUARIO, HTTP_STATUS_CODES } from '../../config/httpStatusCodes.js'
import prismaCliente from '../../prisma/index.js'
import { AppError } from '../../error/appError.js'

class NovoUsuarioServico {
  async executar(nome, email, usuario, senha, whatsapp, nivelAcesso) {
    if (!nome || !email || !usuario || !senha) {
      throw new AppError(
        'Campos obrigatórios ausentes',
        HTTP_STATUS_CODES.BAD_REQUEST,
        'CAMPOS_OBRIGATORIOS'
      )
    }

    try {
      const senhaCriptografada = await bcrypt.hash(senha, 8)

      const novoUsuario = await prismaCliente.usuario.create({
        data: {
          nome: String(nome).trim(),
          email: String(email).trim().toLowerCase(),
          usuario: String(usuario).trim().toLowerCase(),
          senha: senhaCriptografada,
          whatsapp: whatsapp ? String(whatsapp).trim() : null,
          nivelAcesso,
        },
      })

      return novoUsuario
    } catch (error) {
      // Captura atômica de concorrência com chave única no PostgreSQL (código P2002 do Prisma)
      if (error.code === 'P2002') {
        const target = Array.isArray(error.meta?.target)
          ? error.meta.target.join(', ')
          : String(error.meta?.target || '')

        if (target.includes('usuario')) {
          throw new AppError(
            ERRO_MSG_USUARIO.USUARIO_JA_EXISTE,
            HTTP_STATUS_CODES.CONFLICT,
            'USUARIO_NOT_AVAILABLE'
          )
        }
        if (target.includes('email')) {
          throw new AppError(
            'Este email já está cadastrado',
            HTTP_STATUS_CODES.CONFLICT,
            'EMAIL_NOT_AVAILABLE'
          )
        }
        throw new AppError(
          'Usuário ou e-mail já cadastrado no sistema',
          HTTP_STATUS_CODES.CONFLICT,
          'REGISTRO_DUPLICADO'
        )
      }
      throw error
    }
  }
}

export { NovoUsuarioServico }
