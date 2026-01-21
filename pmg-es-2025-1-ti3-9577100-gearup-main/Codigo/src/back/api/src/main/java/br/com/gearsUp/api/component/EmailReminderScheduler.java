package br.com.gearsUp.api.component;

import br.com.gearsUp.api.model.Agendamento;
import br.com.gearsUp.api.model.Usuario;
import br.com.gearsUp.api.repository.AgendamentoRepository;
import br.com.gearsUp.api.repository.UsuarioRepository;
import br.com.gearsUp.api.service.SendEmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Component
public class EmailReminderScheduler {

    private static final Logger logger = LoggerFactory.getLogger(EmailReminderScheduler.class);

    @Autowired
    private AgendamentoRepository agendamentoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private SendEmailService sendEmailService;

    // Executa todo dia à meia-noite (00:00:00)
    @Scheduled(cron = "0 0 0 * * *")
    public void enviarLembretesDeAgendamento() {
        logger.info("=== Iniciando envio de lembretes de agendamento às: {} ===", LocalDateTime.now());

        try {
            LocalDate amanha = LocalDate.now().plusDays(1);
            List<Agendamento> agendamentos = agendamentoRepository.findByData(amanha);

            logger.info("Encontrados {} agendamento(s) para amanhã ({})", agendamentos.size(), amanha);

            int emailsEnviados = 0;
            int emailsFalharam = 0;

            for (Agendamento agendamento : agendamentos) {
                try {
                    Usuario usuario = usuarioRepository.findById(agendamento.getIdCliente()).orElse(null);

                    if (usuario != null && usuario.getEmail() != null && !usuario.getEmail().isEmpty()) {
                        // Formatar data e hora
                        DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
                        DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm");

                        String dataFormatada = agendamento.getData().format(dateFormatter);
                        String horaFormatada = agendamento.getHorario().format(timeFormatter);

                        // Chamada corrigida com os getters corretos
                        sendEmailService.enviarLembreteAgendamento(
                                usuario.getEmail(),
                                usuario.getNome(),
                                agendamento.getTipoServico(),
                                dataFormatada,
                                horaFormatada,
                                agendamento.getModeloVeiculo(),
                                agendamento.getPlacaVeiculo()
                        );

                        emailsEnviados++;
                        logger.info("Lembrete enviado para: {} (Agendamento ID: {})",
                                usuario.getEmail(), agendamento.getId());

                    } else {
                        logger.warn("Usuario não encontrado ou sem email para agendamento ID: {}",
                                agendamento.getId());
                    }

                } catch (Exception e) {
                    emailsFalharam++;
                    logger.error("Erro ao enviar lembrete para agendamento ID {}: {}",
                            agendamento.getId(), e.getMessage());
                }
            }

            logger.info("=== Resumo do envio de lembretes ===");
            logger.info("Total de agendamentos processados: {}", agendamentos.size());
            logger.info("Emails enviados com sucesso: {}", emailsEnviados);
            logger.info("Emails que falharam: {}", emailsFalharam);
            logger.info("=== Fim do processo de lembretes ===");

        } catch (Exception e) {
            logger.error("Erro geral no processo de envio de lembretes: {}", e.getMessage(), e);
        }
    }

    // Método adicional para teste manual (remove depois que confirmar que funciona)
    @Scheduled(cron = "0 */5 * * * *") // A cada 5 minutos - APENAS PARA TESTE
    public void testeConexaoEmail() {
        // Descomente para testar se o scheduler está funcionando
        //logger.info("Teste de scheduler executado às: {}", LocalDateTime.now());
    }
}
