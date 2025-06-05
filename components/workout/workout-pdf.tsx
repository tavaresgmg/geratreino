import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { GeneratedWorkout } from '@/lib/openai';

// Estilos para o PDF
const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
    borderBottom: '2 solid #00D97E',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00D97E',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  infoSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    backgroundColor: '#f5f5f5',
    padding: 10,
    borderRadius: 5,
  },
  infoBox: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  daySection: {
    marginBottom: 20,
    pageBreakInside: 'avoid',
  },
  dayHeader: {
    backgroundColor: '#00D97E',
    color: 'white',
    padding: 8,
    marginBottom: 10,
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  daySubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  exercise: {
    marginBottom: 10,
    paddingBottom: 10,
    borderBottom: '1 solid #e0e0e0',
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  exerciseDetails: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 4,
  },
  exerciseDetail: {
    fontSize: 10,
    color: '#333',
  },
  exerciseObs: {
    fontSize: 10,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 4,
  },
  observationsSection: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 5,
  },
  observationsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#00D97E',
  },
  observation: {
    fontSize: 10,
    marginBottom: 5,
    paddingLeft: 10,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    textAlign: 'center',
    fontSize: 10,
    color: '#666',
  },
});

// Componente do documento PDF
export const WorkoutPDF = ({ workout, profile }: { workout: GeneratedWorkout; profile: any }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.title}>GeraTreino</Text>
        <Text style={styles.subtitle}>Treino Personalizado com IA</Text>
      </View>

      <View style={styles.infoSection}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Aluno</Text>
          <Text style={styles.infoValue}>{profile.full_name}</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Objetivo</Text>
          <Text style={styles.infoValue}>{workout.objetivo}</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Duração</Text>
          <Text style={styles.infoValue}>{workout.duracao_semanas} semanas</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Frequência</Text>
          <Text style={styles.infoValue}>{workout.frequencia_semanal}x/semana</Text>
        </View>
      </View>

      {workout.divisao.map((dia, index) => (
        <View key={index} style={styles.daySection}>
          <View style={styles.dayHeader}>
            <Text style={styles.dayTitle}>{dia.dia}</Text>
            <Text style={styles.daySubtitle}>{dia.foco} • {dia.duracao_estimada}</Text>
          </View>

          {dia.exercicios.map((exercicio, exIndex) => (
            <View key={exIndex} style={styles.exercise}>
              <Text style={styles.exerciseName}>{exercicio.nome}</Text>
              <View style={styles.exerciseDetails}>
                <Text style={styles.exerciseDetail}>Séries: {exercicio.series}</Text>
                <Text style={styles.exerciseDetail}>Repetições: {exercicio.repeticoes}</Text>
                <Text style={styles.exerciseDetail}>Descanso: {exercicio.descanso}</Text>
              </View>
              {exercicio.observacoes && (
                <Text style={styles.exerciseObs}>{exercicio.observacoes}</Text>
              )}
            </View>
          ))}
        </View>
      ))}

      {workout.observacoes_gerais && workout.observacoes_gerais.length > 0 && (
        <View style={styles.observationsSection}>
          <Text style={styles.observationsTitle}>Observações Importantes</Text>
          {workout.observacoes_gerais.map((obs, index) => (
            <Text key={index} style={styles.observation}>• {obs}</Text>
          ))}
        </View>
      )}

      <Text style={styles.footer}>
        Treino gerado em {new Date().toLocaleDateString('pt-BR')} • GeraTreino.com.br
      </Text>
    </Page>
  </Document>
);