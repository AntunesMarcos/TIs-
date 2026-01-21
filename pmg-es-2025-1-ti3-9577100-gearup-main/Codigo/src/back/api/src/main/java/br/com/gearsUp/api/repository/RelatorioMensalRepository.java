package br.com.gearsUp.api.repository;

import br.com.gearsUp.api.model.RelatorioMensal;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RelatorioMensalRepository extends JpaRepository<RelatorioMensal, Long> {
    List<RelatorioMensal> findByMesAno(String mesAno);
}
