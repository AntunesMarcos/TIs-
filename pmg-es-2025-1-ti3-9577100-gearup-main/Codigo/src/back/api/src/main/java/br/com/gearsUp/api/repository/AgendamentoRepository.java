package br.com.gearsUp.api.repository;

import br.com.gearsUp.api.model.Agendamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {
    List<Agendamento> findByIdCliente(Long idCliente);

    @Query("SELECT a.status, COUNT(a) FROM Agendamento a WHERE MONTH(a.data) = :mes AND YEAR(a.data) = :ano GROUP BY a.status")
    List<Object[]> contarPorStatusEAnoMes(@Param("ano") int ano, @Param("mes") int mes);

    List<Agendamento> findByIdClienteAndDataBetween(Long idCliente, LocalDate inicio, LocalDate fim);

    List<Agendamento> findByData(LocalDate data);


}
