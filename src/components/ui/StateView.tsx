import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Icon, IconName } from '@/components/ui/Icons';
import {
  colors,
  fonts,
  lineHeight,
  radius,
  shadows,
  space,
  type,
} from '@/theme/tokens';

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  text: string;
  actionLabel: string;
  onAction: () => void;
}

export function EmptyState({
  icon = 'work',
  title,
  text,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={48} color={colors.line2} strokeWidth={1.5} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{text}</Text>
      <View style={styles.emptyAction}>
        <Button title={actionLabel} onPress={onAction} variant="primary" />
      </View>
    </View>
  );
}

export interface InlineErrorProps {
  title: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function InlineError({
  title,
  text,
  actionLabel,
  onAction,
}: InlineErrorProps) {
  return (
    <View style={styles.errorBox} accessibilityRole="alert">
      <View style={styles.errorHeader}>
        <Icon name="alert" size={20} color={colors.danger} strokeWidth={1.75} />
        <Text style={styles.errorTitle}>{title}</Text>
      </View>
      <Text style={styles.errorText}>{text}</Text>
      {actionLabel && onAction ? (
        <View style={styles.errorAction}>
          <Button
            title={actionLabel}
            onPress={onAction}
            variant="secondary"
          />
        </View>
      ) : null}
    </View>
  );
}

export interface ConfirmModalProps {
  visible: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmVariant?: 'primary' | 'danger';
}

export function ConfirmModal({
  visible,
  title,
  text,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  confirmVariant = 'primary',
}: ConfirmModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCancel}
          accessibilityLabel="Закрыть окно"
        />
        <View
          style={[styles.modalCard, shadows.modal]}
          accessibilityViewIsModal
        >
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalText}>{text}</Text>
          <View style={styles.modalActions}>
            <Button
              title={confirmLabel}
              onPress={onConfirm}
              variant={confirmVariant}
              fullWidth
            />
            <Button
              title={cancelLabel}
              onPress={onCancel}
              variant="secondary"
              fullWidth
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    paddingVertical: space.xxxl,
    paddingHorizontal: space.xl,
    alignItems: 'flex-start',
    gap: space.m,
  },
  emptyIcon: {
    marginBottom: space.xs,
  },
  emptyTitle: {
    fontFamily: fonts.semibold,
    fontSize: type.h3,
    lineHeight: lineHeight.h3,
    color: colors.ink,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
    maxWidth: 320,
  },
  emptyAction: {
    marginTop: space.s,
  },
  errorBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.lg,
    padding: space.l,
    gap: space.s,
  },
  errorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
  },
  errorTitle: {
    fontFamily: fonts.semibold,
    fontSize: type.body,
    lineHeight: lineHeight.body,
    color: colors.ink,
    flexShrink: 1,
  },
  errorText: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
  },
  errorAction: {
    marginTop: space.xs,
    alignSelf: 'flex-start',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(28, 26, 23, 0.42)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: space.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.raised,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.xxl,
    gap: space.m,
  },
  modalTitle: {
    fontFamily: fonts.semibold,
    fontSize: type.h2,
    lineHeight: lineHeight.h2,
    letterSpacing: -0.2,
    color: colors.ink,
  },
  modalText: {
    fontFamily: fonts.regular,
    fontSize: type.body,
    lineHeight: lineHeight.body,
    color: colors.ink2,
  },
  modalActions: {
    marginTop: space.s,
    gap: space.s,
  },
});
