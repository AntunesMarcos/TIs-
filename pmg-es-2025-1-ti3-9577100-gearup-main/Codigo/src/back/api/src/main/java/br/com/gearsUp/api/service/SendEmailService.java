package br.com.gearsUp.api.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import br.com.gearsUp.api.Exception.SendEmailException;

@Service
public class SendEmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${app.email.from}")
    private String emailFrom;

    @Value("${app.email.empresa}")
    private String nomeEmpresa;

    public void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            message.setFrom(emailFrom);

            mailSender.send(message);
            System.out.println("Email enviado com sucesso para: " + to);
        } catch (MailException e) {
            System.err.println("Erro ao enviar email para " + to + ": " + e.getMessage());
            throw new SendEmailException("Falha ao enviar e-mail: " + e.getMessage(), e);
        }
    }

    public void enviarEmailBoasVindas(String to, String nomeUsuario) {
        String subject = "Bem-vindo à " + nomeEmpresa + "!";
        String body = String.format(
                "Olá %s,\n\n" +
                        "Seja bem-vindo(a) à %s!\n\n" +
                        "Seu cadastro foi realizado com sucesso. Agora você pode agendar nossos serviços e acompanhar seus agendamentos.\n\n" +
                        "Estamos aqui para cuidar do seu veículo com a melhor qualidade e atendimento.\n\n" +
                        "Atenciosamente,\n" +
                        "Equipe %s",
                nomeUsuario, nomeEmpresa, nomeEmpresa
        );

        sendEmail(to, subject, body);
    }

    public void enviarEmailConfirmacaoAgendamento(String to, String nomeUsuario, String tipoServico,
                                                  String data, String horario, String modeloVeiculo, String placa) {
        String subject = "Confirmação de Agendamento - " + nomeEmpresa;
        String body = String.format(
                "Olá %s,\n\n" +
                        "Seu agendamento foi confirmado com sucesso!\n\n" +
                        "📅 DETALHES DO AGENDAMENTO:\n" +
                        "Serviço: %s\n" +
                        "Data: %s\n" +
                        "Horário: %s\n" +
                        "Veículo: %s\n" +
                        "Placa: %s\n\n" +
                        "📍 Por favor, chegue com 10 minutos de antecedência.\n" +
                        "📱 Em caso de necessidade de reagendamento, entre em contato conosco.\n\n" +
                        "Obrigado por escolher a %s!\n\n" +
                        "Atenciosamente,\n" +
                        "Equipe %s",
                nomeUsuario, tipoServico, data, horario, modeloVeiculo, placa, nomeEmpresa, nomeEmpresa
        );

        sendEmail(to, subject, body);
    }

    public void enviarLembreteAgendamento(String to, String nomeUsuario, String tipoServico,
                                          String data, String horario, String modeloVeiculo, String placa) {
        String subject = "🔔 Lembrete: Agendamento Amanhã - " + nomeEmpresa;
        String body = String.format(
                "Olá %s,\n\n" +
                        "Este é um lembrete amigável sobre seu agendamento para AMANHÃ!\n\n" +
                        "📅 DETALHES DO SEU AGENDAMENTO:\n" +
                        "Serviço: %s\n" +
                        "Data: %s\n" +
                        "Horário: %s\n" +
                        "Veículo: %s\n" +
                        "Placa: %s\n\n" +
                        "⏰ Lembre-se de chegar com 10 minutos de antecedência.\n" +
                        "🔧 Nossa equipe estará pronta para atendê-lo(a).\n" +
                        "📱 Em caso de imprevistos, entre em contato conosco.\n\n" +
                        "Aguardamos você!\n\n" +
                        "Atenciosamente,\n" +
                        "Equipe %s",
                nomeUsuario, tipoServico, data, horario, modeloVeiculo, placa, nomeEmpresa
        );

        sendEmail(to, subject, body);
    }
}