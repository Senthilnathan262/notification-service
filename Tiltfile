update_settings(max_parallel_updates=1)

docker_compose("./docker-compose.yml")

docker_build(
    'notification-service-image',
    '.',
    dockerfile='Dockerfile',
    target='development',
    live_update=[
        sync('.', '/app'),
        run('cd /app && pnpm install', trigger=['package.json', 'pnpm-lock.yaml']),
        restart_container()
    ]
)

dc_resource(
    'notification-service',
    # port_forwards=['3020:3000'],
    labels=['notification-service'],
    resource_deps=['redis']
)

dc_resource(
    'redis',
    labels=['redis']
)
