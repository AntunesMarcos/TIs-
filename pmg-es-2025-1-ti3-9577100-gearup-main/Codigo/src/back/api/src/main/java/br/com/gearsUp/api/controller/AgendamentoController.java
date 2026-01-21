package br.com.gearsUp.api.controller;

import br.com.gearsUp.api.dto.AgendamentoDTO;
import br.com.gearsUp.api.dto.AgendamentoFuncionarioDTO;
import br.com.gearsUp.api.model.Agendamento;
import br.com.gearsUp.api.model.Cliente;
import br.com.gearsUp.api.model.Usuario;
import br.com.gearsUp.api.repository.AgendamentoRepository;
import br.com.gearsUp.api.repository.ClienteRepository;
import br.com.gearsUp.api.repository.UsuarioRepository;
import br.com.gearsUp.api.service.SendEmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/agendamentos")
@CrossOrigin(origins = "*")
public class AgendamentoController {

    @Autowired
    private AgendamentoRepository agendamentoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ClienteRepository clienteRepository;

    @Autowired
    private SendEmailService sendEmailService;

    @PostMapping
    public ResponseEntity<?> criarAgendamento(@RequestBody AgendamentoDTO dto) {
        try {
            Agendamento agendamento = new Agendamento();
            agendamento.setIdCliente(dto.getIdCliente());
            agendamento.setTipoServico(dto.getTipoServico());
            agendamento.setData(LocalDate.parse(dto.getData()));
            agendamento.setHorario(LocalTime.parse(dto.getHorario()));
            agendamento.setModeloVeiculo(dto.getModeloVeiculo());
            agendamento.setPlacaVeiculo(dto.getPlacaVeiculo());
            agendamento.setObservacoes(dto.getObservacoes());
            agendamento.setStatus("Agendado");

            Agendamento agendamentoSalvo = agendamentoRepository.save(agendamento);

            Optional<Usuario> usuarioOpt = usuarioRepository.findById(dto.getIdCliente());
            if (usuarioOpt.isPresent()) {
                Usuario usuario = usuarioOpt.get();

                DateTimeFormatter formatoData = DateTimeFormatter.ofPattern("dd/MM/yyyy");
                DateTimeFormatter formatoHora = DateTimeFormatter.ofPattern("HH:mm");

                String dataFormatada = agendamento.getData().format(formatoData);
                String horaFormatada = agendamento.getHorario().format(formatoHora);

                try {
                    sendEmailService.enviarEmailConfirmacaoAgendamento(
                            usuario.getEmail(),
                            usuario.getNome(),
                            agendamento.getTipoServico(),
                            dataFormatada,
                            horaFormatada,
                            agendamento.getModeloVeiculo(),
                            agendamento.getPlacaVeiculo()
                    );
                } catch (Exception emailException) {
                    // Logar erro e seguir em frente para não travar a criação do agendamento
                    System.err.println("Erro ao enviar email de confirmação: " + emailException.getMessage());
                }
            }

            return ResponseEntity.ok(agendamentoSalvo);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro ao criar agendamento: " + e.getMessage());
        }
    }

    @GetMapping("/todos")
    public List<AgendamentoFuncionarioDTO> listarTodosComNomeCliente() {
        List<Agendamento> agendamentos = agendamentoRepository.findAll();

        return agendamentos.stream().map(agendamento -> {
            AgendamentoFuncionarioDTO dto = new AgendamentoFuncionarioDTO();
            dto.setId(agendamento.getId());
            dto.setTipoServico(agendamento.getTipoServico());
            dto.setHorario(LocalDateTime.of(agendamento.getData(), agendamento.getHorario()));
            dto.setModeloVeiculo(agendamento.getModeloVeiculo());
            dto.setPlacaVeiculo(agendamento.getPlacaVeiculo());
            dto.setStatus(agendamento.getStatus());

            Optional<Usuario> usuarioOpt = usuarioRepository.findById(agendamento.getIdCliente());
            if (usuarioOpt.isPresent()) {
                Usuario usuario = usuarioOpt.get();
                dto.setNomeCliente(usuario.getNome());

                if (usuario instanceof Cliente) {
                    dto.setTelefoneCliente(((Cliente) usuario).getCelular());
                } else {
                    dto.setTelefoneCliente("Desconhecido");
                }
            } else {
                dto.setNomeCliente("Desconhecido");
                dto.setTelefoneCliente("Desconhecido");
            }
            return dto;
        }).collect(Collectors.toList());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> atualizarStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String novoStatus = body.get("status");
        if (novoStatus == null || novoStatus.isEmpty()) {
            return ResponseEntity.badRequest().body("Status não informado");
        }

        Optional<Agendamento> agendamentoOpt = agendamentoRepository.findById(id);
        if (agendamentoOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Agendamento agendamento = agendamentoOpt.get();
        agendamento.setStatus(novoStatus);
        Agendamento atualizado = agendamentoRepository.save(agendamento);
        return ResponseEntity.ok(atualizado);
    }

    @PutMapping("/{id}/observacoes")
    public ResponseEntity<?> atualizarObservacoes(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String novaObs = body.get("observacoes");
        if (novaObs == null) {
            return ResponseEntity.badRequest().body("Observações não informadas");
        }

        Optional<Agendamento> agendamentoOpt = agendamentoRepository.findById(id);
        if (agendamentoOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Agendamento agendamento = agendamentoOpt.get();
        agendamento.setObservacoes(novaObs);
        Agendamento atualizado = agendamentoRepository.save(agendamento);
        return ResponseEntity.ok(atualizado);
    }

    @GetMapping("/{id}/observacoes")
    public ResponseEntity<String> buscarObservacoes(@PathVariable Long id) {
        return agendamentoRepository.findById(id)
                .map(agendamento -> ResponseEntity.ok(agendamento.getObservacoes() != null ? agendamento.getObservacoes() : ""))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/cliente/{idCliente}")
    public List<Agendamento> listarPorCliente(@PathVariable Long idCliente) {
        return agendamentoRepository.findByIdCliente(idCliente);
    }

    @PostMapping("/agendamentoFuncionario")
    public ResponseEntity<String> criarAgendamentoFuncionario(@RequestBody AgendamentoFuncionarioDTO dto) {
        try {
            Cliente cliente = clienteRepository.findByNomeAndCelular(dto.getNomeCliente(), dto.getTelefoneCliente())
                    .orElseGet(() -> {
                        Cliente novo = new Cliente();
                        novo.setNome(dto.getNomeCliente());
                        novo.setCelular(dto.getTelefoneCliente());

                        // Email e senha gerados automaticamente para cliente presencial
                        String timestamp = String.valueOf(System.currentTimeMillis());
                        novo.setEmail("cliente.presencial" + timestamp + "@gearup.com");
                        novo.setSenha("senha" + timestamp);

                        return clienteRepository.save(novo);
                    });

            Agendamento agendamento = new Agendamento();
            agendamento.setIdCliente(cliente.getId());
            agendamento.setTipoServico(dto.getTipoServico());
            agendamento.setData(dto.getHorario().toLocalDate());
            agendamento.setHorario(dto.getHorario().toLocalTime());
            agendamento.setModeloVeiculo(dto.getModeloVeiculo() + (dto.getAno() != null ? "-" + dto.getAno() : ""));
            agendamento.setPlacaVeiculo(dto.getPlacaVeiculo());
            agendamento.setStatus("Agendado");

            agendamentoRepository.save(agendamento);

            return ResponseEntity.ok("Agendamento do funcionário cadastrado com sucesso!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro ao criar agendamento: " + e.getMessage());
        }
    }

    @GetMapping("/proximos/{idCliente}")
    public ResponseEntity<List<Agendamento>> buscarAgendamentosProximos(@PathVariable Long idCliente) {
        LocalDate hoje = LocalDate.now();
        LocalDate limite = hoje.plusDays(2);
        List<Agendamento> proximos = agendamentoRepository.findByIdClienteAndDataBetween(idCliente, hoje, limite);
        return ResponseEntity.ok(proximos);
    }
}
