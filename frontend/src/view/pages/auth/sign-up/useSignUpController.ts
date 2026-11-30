import { useMemo } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';

import { useAuth } from '../../../../app/hooks/useAuth';
import { authService } from '../../../../app/services/authService';

const createSchema = (t: TFunction) =>
    z.object({
        firstName: z.string().trim().min(1, t('validation.firstName')),
        lastName: z.string().trim().min(1, t('validation.lastName')),
        email: z.email(t('validation.invalidEmail')),
        password: z.string().min(8, t('validation.passwordMin')),
    });

export type SignUpSchema = z.infer<ReturnType<typeof createSchema>>;

export function useSignUpController() {
    const { t } = useTranslation();
    const { signIn } = useAuth();

    const schema = useMemo(() => createSchema(t), [t]);

    const {
        register,
        handleSubmit: hookFormSubmit,
        formState: { errors },
    } = useForm<SignUpSchema>({
        resolver: zodResolver(schema),
    });

    const { mutate, isPending } = useMutation({
        mutationFn: authService.signUp,
        onSuccess: ({ accessToken }) => signIn(accessToken),
        onError: error => {
            const isEmailInUse = isAxiosError(error) && error.response?.status === 409;

            toast.error(isEmailInUse ? t('auth.signUp.emailInUse') : t('auth.signUp.error'));
        },
    });

    const handleSubmit = hookFormSubmit(data => mutate(data));

    return { register, errors, handleSubmit, isPending };
}
