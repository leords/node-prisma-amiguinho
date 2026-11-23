import prismaCliente from '../../prisma/index.js'

class BuscarFechamentoServico {
  async executar(vendedor, setor, data) {
    try {
      if (vendedor) {
        const resultado = await prismaCliente.fechamento.findFirst({
          where: {
            vendedor,
            setor,
            dia: data,
          },
        })

        if (!resultado) {
          return null
        }

        return resultado
      }

      // Quando vendedor não for informado, retorna todos os fechamentos do setor na data
      const resultados = await prismaCliente.fechamento.findMany({
        where: {
          setor,
          dia: data,
        },
        orderBy: {
          vendedor: 'asc',
        },
      })

      return resultados
    } catch (error) {
      console.log(error)
      throw error
    }
  }
}

export { BuscarFechamentoServico }
