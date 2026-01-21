package br.com.gearsUp.api.controller;

import br.com.gearsUp.api.model.RelatorioMensal;
import br.com.gearsUp.api.service.RelatorioMensalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@CrossOrigin(origins = "*") 
@RequestMapping("/api/relatorios")
public class RelatorioMensalController {

    @Autowired
    private RelatorioMensalService relatorioService;

    @PostMapping("/gerar")
    public ResponseEntity<String> gerarRelatorio(@RequestParam int ano, @RequestParam int mes) {
        LocalDate referencia = LocalDate.of(ano, mes, 1);
        relatorioService.gerarRelatorioMensal(referencia);
        return ResponseEntity.ok("Relatório gerado com sucesso.");
    }

    @GetMapping("/por-mes")
    public List<RelatorioMensal> consultarPorMes(@RequestParam String mesAno) {
        return relatorioService.consultarPorMes(mesAno);
    }
}
