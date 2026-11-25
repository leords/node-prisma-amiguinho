import { Router } from 'express'
import { NovoUsuarioControlador } from '../controlador/usuario/novoUsuarioControlador.js'
import { ListarUsuarioControlador } from '../controlador/usuario/listarUsuarioControlador.js'
import { AlterarUsuarioControlador } from '../controlador/usuario/alterarUsuarioControlador.js'
import { EsqueciSenhaControlador } from '../controlador/usuario/esqueciSenhaControlador.js'
import { ResetarSenhaControlador } from '../controlador/usuario/resetarSenhaControlador.js'
import { nivelAcessoMiddleware } from '../middleware/nivelAcessoMiddleware.js'
import { autenticadorMiddleware } from '../middleware/autenticadorMiddleware.js'
import { LoginUsuario } from '../controlador/loginUsuario/loginUsuario.js'
import { RefreshTokenControlador } from '../controlador/refleshToken/refleshTokenControlador.js'
import { LogoutUsuarioControlador } from '../controlador/usuario/logoutUsuarioControlador.js'

const rotas = Router()

rotas.post('/login', new LoginUsuario().tratar)

rotas.post(
  '/refresh-token', 
  new RefreshTokenControlador().tratar
)
rotas.post(
  '/logout',
  new LogoutUsuarioControlador().tratar
)

rotas.post(
  '/novo-usuario',
  autenticadorMiddleware,
  nivelAcessoMiddleware(['ADMIN']),
  new NovoUsuarioControlador().tratar
)
rotas.get(
  '/listar-usuario',
  autenticadorMiddleware,
  nivelAcessoMiddleware(['ADMIN']),
  new ListarUsuarioControlador().tratar
)
rotas.patch(
  '/alterar-usuario/:id',
  autenticadorMiddleware,
  nivelAcessoMiddleware(['ADMIN']),
  new AlterarUsuarioControlador().tratar
)
rotas.post(
  '/esqueci-senha',
  new EsqueciSenhaControlador().tratar
)
rotas.post(
  '/resetar-senha',
  new ResetarSenhaControlador().tratar
)

export { rotas as usuarioRotas }
