import LoginForm from './LoginForm'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error_description?: string }>
}) {
  const params = await searchParams
  const urlError = params.error_description
    ? decodeURIComponent(params.error_description)
    : null

  return <LoginForm urlError={urlError} />
}
