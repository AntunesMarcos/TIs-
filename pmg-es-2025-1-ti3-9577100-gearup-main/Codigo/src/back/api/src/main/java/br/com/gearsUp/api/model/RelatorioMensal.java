package br.com.gearsUp.api.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class RelatorioMensal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String mesAno; // Exemplo: "05/2025"

    private String status;

    private long quantidade;

    private LocalDate dataGeracao;

    // Getters e Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getMesAno() { return mesAno; }
    public void setMesAno(String mesAno) { this.mesAno = mesAno; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public long getQuantidade() { return quantidade; }
    public void setQuantidade(long quantidade) { this.quantidade = quantidade; }

    public LocalDate getDataGeracao() { return dataGeracao; }
    public void setDataGeracao(LocalDate dataGeracao) { this.dataGeracao = dataGeracao; }
}