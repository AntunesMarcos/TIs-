package br.com.gearsUp.api.service;

import br.com.gearsUp.api.model.RelatorioMensal;
import br.com.gearsUp.api.repository.AgendamentoRepository;
import br.com.gearsUp.api.repository.RelatorioMensalRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class RelatorioMensalService {

    @Autowired
    private AgendamentoRepository agendamentoRepository;

    @Autowired
    private RelatorioMensalRepository relatorioRepository;

    public void gerarRelatorioMensal(LocalDate referencia) {
    String mesAno = referencia.format(DateTimeFormatter.ofPattern("MM/yyyy"));

    // Apaga todos os registros antigos do mesmo mês
    relatorioRepository.deleteAll(relatorioRepository.findByMesAno(mesAno));

    List<Object[]> resultados = agendamentoRepository.contarPorStatusEAnoMes(
        referencia.getYear(), referencia.getMonthValue()
    );

    for (Object[] linha : resultados) {
        String status = (String) linha[0];
        Long quantidade = (Long) linha[1];

        RelatorioMensal relatorio = new RelatorioMensal();
        relatorio.setMesAno(mesAno);
        relatorio.setStatus(status);
        relatorio.setQuantidade(quantidade);
        relatorio.setDataGeracao(LocalDate.now());

        relatorioRepository.save(relatorio);
        }
    }



    public List<RelatorioMensal> consultarPorMes(String mesAno) {
        return relatorioRepository.findByMesAno(mesAno);
    }
}