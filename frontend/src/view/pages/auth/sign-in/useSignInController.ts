import { useMemo } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';

import { useAuth } from '../../../../app/hooks/useAuth';
import { authService } from '../../../../app/services/authService';

const createSchema = (t: TFunction) =>
    z.object({
        email: z.email(t('validation.invalidEmail')),
        password: z.string().nonempty(t('validation.passwordRequired')),
    });

type SignInSchema = z.infer<ReturnType<typeof createSchema>>;

export function useSignInController() {
    const { t } = useTranslation();
    const { signIn } = useAuth();

    const schema = useMemo(() => createSchema(t), [t]);

    const {
        register,
        handleSubmit: hookFormSubmit,
        formState: { errors },
    } = useForm<SignInSchema>({
        resolver: zodResolver(schema),
    });

    const { mutate, isPending } = useMutation({
        mutationFn: authService.signIn,
        onSuccess: ({ accessToken }) => signIn(accessToken),
        onError: error => {
            const isInvalidCredentials = isAxiosError(error) && error.response?.status === 401;

            toast.error(isInvalidCredentials ? t('auth.signIn.invalidCredentials') : t('auth.signIn.error'));
        },
    });

    const handleSubmit = hookFormSubmit(data => mutate(data));

    return { register, errors, handleSubmit, isPending };
}
