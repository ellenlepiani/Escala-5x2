// Versão da escala feita para imprimir ou salvar em PDF.
// Fica escondida na tela e só aparece na impressão.

import type { Escala, Funcionario, Turno } from "@/lib/tipos";
import { identidade } from "@/config/identidade";
import {
  DIAS_SEMANA_CURTO,
  dataCompleta,
  diaMes,
  diasDaSemana,
  hojeISO,
  horaCurta,
  inicioDaSemana,
  paraData,
  somarDias,
} from "@/lib/datas";

type Props = {
  inicio: string;
  fim: string;
  escalas: Escala[];
  turnos: Turno[];
  funcionarios: Funcionario[];
};

export function EscalaImpressao({ inicio, fim, escalas, turnos, funcionarios }: Props) {
  // Nome de cada funcionário pelo id
  const nomePorId = new Map<string, string>();
  funcionarios.forEach((f) => nomePorId.set(f.id, f.nome));

  // Quem trabalha em cada dia + turno, em ordem alfabética
  const pessoasPorCelula = new Map<string, string[]>();
  escalas.forEach((e) => {
    const nome = nomePorId.get(e.funcionario_id);
    if (!nome) return;
    const chave = `${e.data}|${e.turno_id}`;
    const lista = pessoasPorCelula.get(chave) ?? [];
    lista.push(nome);
    pessoasPorCelula.set(chave, lista);
  });
  pessoasPorCelula.forEach((lista) => lista.sort((a, b) => a.localeCompare(b, "pt-BR")));

  // Segundas-feiras de todas as semanas do período
  const semanas: string[] = [];
  for (let segunda = inicioDaSemana(inicio); segunda <= fim; segunda = somarDias(segunda, 7)) {
    semanas.push(segunda);
  }

  return (
    <div className="hidden text-black print:block">
      <div className="mb-3">
        <h1 className="text-xl font-bold">{identidade.nome} · Escala</h1>
        <p className="text-sm">
          De {dataCompleta(inicio)} a {dataCompleta(fim)} · gerada em {dataCompleta(hojeISO())}
        </p>
      </div>

      {semanas.map((segunda) => {
        const dias = diasDaSemana(segunda);
        return (
          <section key={segunda} className="mb-4 break-inside-avoid">
            <h2 className="mb-1 text-sm font-bold">
              Semana de {diaMes(dias[0])} a {diaMes(dias[6])}
            </h2>
            <table className="w-full table-fixed border-collapse text-[10px] leading-tight">
              <thead>
                <tr>
                  <th className="w-20 border border-neutral-500 p-1 text-left">Turno</th>
                  {dias.map((d) => (
                    <th key={d} className="border border-neutral-500 p-1 text-center">
                      {DIAS_SEMANA_CURTO[paraData(d).getDay()]} {diaMes(d)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {turnos.map((t) => (
                  <tr key={t.id}>
                    <th className="border border-neutral-500 p-1 text-left align-top">
                      <span className="block font-bold">{t.nome}</span>
                      <span className="font-normal">
                        {horaCurta(t.hora_inicio)}–{horaCurta(t.hora_fim)}
                      </span>
                    </th>
                    {dias.map((d) => {
                      // Dias fora do período ficam com um traço
                      if (d < inicio || d > fim) {
                        return (
                          <td key={d} className="border border-neutral-500 p-1 text-center text-neutral-400">
                            —
                          </td>
                        );
                      }
                      const pessoas = pessoasPorCelula.get(`${d}|${t.id}`) ?? [];
                      return (
                        <td key={d} className="border border-neutral-500 p-1 align-top">
                          {pessoas.length === 0 ? (
                            <span className="text-neutral-500">Ninguém</span>
                          ) : (
                            pessoas.map((nome, i) => (
                              <span key={`${nome}-${i}`} className="block">
                                {nome}
                              </span>
                            ))
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}
    </div>
  );
}
